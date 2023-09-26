from flask_restx import fields, Model

trade_fields = {
	"timestamp": fields.Integer,
	"amount": fields.Integer
}
market_price_fields = {
	"marketPrice": fields.Integer,
	"lastTrades": fields.List(fields.Nested(trade_fields))
}


