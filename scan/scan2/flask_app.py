import fcntl
from datetime import datetime

from apscheduler.schedulers.background import BackgroundScheduler
from flask import Flask

from scan2.flaskappwrapper import FlaskAppWrapper

flask_app = Flask(__name__)


@flask_app.after_request
def after_request(response):
	response.headers.add('Access-Control-Allow-Origin', '*')
	# response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
	response.headers.add('Access-Control-Allow-Headers', '*')
	response.headers.add('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS')
	return response


app = FlaskAppWrapper(flask_app)
app.register_extensions()
app.add_api_endpoints()


def start_schedulers():
	print("Starting schedulers")
	next_run_time = datetime.now()

	duck_achievement_sched = BackgroundScheduler(daemon=True)
	duck_achievement_sched.add_job(app.duck_achievement_parser.parse, 'interval', seconds=60,
								   next_run_time=next_run_time, misfire_grace_time=None)
	duck_achievement_sched.start()

	turtle_achievement_sched = BackgroundScheduler(daemon=True)
	turtle_achievement_sched.add_job(app.turtle_achievement_parser.parse, 'interval', seconds=60,
									 next_run_time=next_run_time, misfire_grace_time=None)
	turtle_achievement_sched.start()

next_run_time = datetime.now()
f1 = open("egg.lock", "wb")
try:
	fcntl.flock(f1.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
	egg_price_sched = BackgroundScheduler(daemon=True)
	egg_price_sched.add_job(app.egg_price_parser.parse, 'interval', seconds=60, next_run_time=next_run_time)
	egg_price_sched.start()
	print("Egg data started")
except:
	print("Egg data locked")

f1 = open("egg.lock", "wb")
try:
	fcntl.flock(f1.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
	egg_price_sched = BackgroundScheduler(daemon=True)
	egg_price_sched.add_job(app.egg_price_parser.parse, 'interval', seconds=60, next_run_time=next_run_time)
	egg_price_sched.start()
	print("Egg data started")
except:
	print("Egg data locked")

f2 = open("marketdata.lock", "wb")
try:
	fcntl.flock(f2.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
	marketdata_sched = BackgroundScheduler(daemon=True)
	marketdata_sched.add_job(app.marketdata_parser.parse, 'interval', seconds=60, next_run_time=next_run_time)
	marketdata_sched.start()
	print("Marketdata started")
except:
	print("Marketdata locked")

try:
	start_schedulers()
except:
	print("Error starting schedulers!")


def create_app():
	return app.run(debug=True)


if __name__ == "__main__":
	app.run(debug=True).run(debug=True)
