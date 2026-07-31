from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel


app = FastAPI()


# React connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TrainInput(BaseModel):
    train_no: str
    source: str
    destination: str



@app.get("/")
def home():
    return {
        "message":"Railway AI Backend Running"
    }



@app.post("/predict")
def predict(data: TrainInput):

    train = data.train_no
    source = data.source
    destination = data.destination


    # Here connect your ML model
    # model.predict() will come here


    result = {

        "train_number": train,

        "route":
        source + " → " + destination,

        "delay":
        "15 minutes",

        "traffic":
        "HIGH",

        "status":
        "Delayed"

    }


    return result