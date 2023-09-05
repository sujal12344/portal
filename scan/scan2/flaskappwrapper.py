from scan2.tools.ext import cache


class FlaskAppWrapper(object):

	def __init__(self, app, **configs):
		self.app = app
		self.configs(**configs)

	def configs(self, **configs):
		for config, value in configs:
			self.app.config[config.upper()] = value

	def add_endpoint(self, endpoint=None, endpoint_name=None, handler=None, methods=['GET'], *args, **kwargs):
		self.app.add_url_rule(endpoint, endpoint_name, handler, methods=methods, *args, **kwargs)

	def register_extensions(self):
		cache.init_app(self.app, config={
										'CACHE_TYPE': 'FileSystemCache',
								   		'CACHE_DIR': 'cache'})

	def run(self, **kwargs):
		return self.app
