from flask import Flask, jsonify
from flask_cors import CORS   # ✅ IMPORTANT
from parser import parse_csv

app = Flask(__name__)
CORS(app)   # ✅ ENABLE CORS

@app.route("/")
def home():
    return "Server is running ✅"

@app.route("/data")
def data():
    return jsonify(parse_csv("../data.csv"))

if __name__ == "__main__":
    app.run(debug=True)