# to run backend => navigate to backend and run => uvicorn main:app --reload

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel          #Pydantic is a data validation library used in FastAPI to define the structure of incoming request data.
import pickle
import numpy as np
import pandas as pd


app = FastAPI()


# CORS config
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Replace with your frontend URL in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Load both models
rf_model = pickle.load(open("random_forest_model.pkl", "rb"))     # random forest model
lr_model = pickle.load(open("linear_model.pkl", "rb"))            # linear regression
label_encoder = pickle.load(open("label_encoder.pkl", "rb"))      # for converting user input(ie string values) into numeric values



# Mapping for categorical variables
fuel_mapping = {'Diesel': 1, 'Petrol': 2,'LPG': 3, 'CNG': 4}
seller_mapping = {'Individual': 1, 'Dealer': 2,  'Trustmark Dealer': 3}
transmission_mapping = {'Manual': 1, 'Automatic': 2}
owner_mapping = {
    'First Owner': 1,
    'Second Owner': 2,
    'Third Owner': 3,
    'Fourth & Above Owner': 4,
    'Test Drive Car': 5
}


#routing example :-
# @app.get('/')            //both x & y are parameter of function
# def testing(x: y):       // x => stores the incoming data from frontend, when this route is called     
#    //code                // y => datatype of 'x' (ie it checks & validate the data type of incomig request (ie it tells FastAPI what datatype 'x' should contain on this route ) )

# @app.get("/hello")                            //example
# def say_hello(name: str):                     //ie 'name' should contain string datatype , if any other datatype is sent from frontend , it will not execute
#     return {"message": "Hello, {name}!"}                      



#routing
@app.get("/")
def read_root():
    return {"message": "Car price prediction backend is running!"}



# Load dataset (already cleaned one)
dataset = pd.read_csv("cleaned_cardetails.csv")

# Extract unique car names (first 2 words only)
car_names = sorted(set([" ".join(name.split()[:2]) for name in dataset['name']]))

@app.get("/car-names")
def get_car_names():
    return {"car_names": car_names}



#defining structure of incoming request data using pydantic model
class CarInput(BaseModel):            #BaseModel is a class from the Pydantic library, which is used in FastAPI to define data models(schemas) for validating data
    year: int                         #CarInput is a subclass of BaseModel(ie we inherit baseModel class). It will get all the functionality of BaseModel 
    km_driven: int
    fuel: str
    seller_type: str
    transmission: str
    owner: str
    mileage: float
    engine: float
    max_power: float
    seats: int
    name: str
    model_type: str = "rf"   # optional, default = "rf"



# #routing
@app.post("/predict")                         # if POST request comes on this route, this function will execute
async def predict_price(data: CarInput):      # FastAPI automatically takes the incoming JSON body/data from frontend and validate it against 'CarInput' class and automatically  convert that data into 'CarInput' object ie 'data' (here 'data' is object of 'CarInput', which get contains whole data from frontend)
    data = data.model_dump()                  # model_dump() => this method converts your Pydantic model (CarInput) into a standard Python dictionary, so we can easily manipulate data using standard syntax like:- year = data["year"]


   # Extract input features (and convert in numeric form)
    year = int(data["year"])
    km_driven = int(data["km_driven"])
    fuel = fuel_mapping.get(data["fuel"], 0)
    seller_type = seller_mapping.get(data["seller_type"], 0)
    transmission = transmission_mapping.get(data["transmission"], 0)
    owner = owner_mapping.get(data["owner"], 0)
    mileage = float(data["mileage"])
    engine = float(data["engine"])
    max_power = float(data["max_power"])
    seats = int(data["seats"])
    name = data["name"]

    # Encode name came from frontend using saved label encoder
    try:
        name_encoded = int(label_encoder.transform([name])[0])    #transform returns a list of array ,even if it's a single value, therefore to get it we use transform()[0] (eg trandform() -> [maruti suzuki] => [2] ,   transform().[0] => 2 )
    except Exception:
        return {"error": f"Car name '{name}' not found in training data."}


    # Optional: model type
    model_type = data.get("model_type", "rf")      #random forest by deafult
    # model_type = data.get("model_type", "lr")    #linear regression (if we want to switch)


    # Final features
    features = np.array([[year, km_driven, fuel, seller_type, transmission,
                          owner, mileage, engine, max_power, seats, name_encoded]])

    # Predict
    if model_type == "lr":
        prediction = lr_model.predict(features)[0]
        model_used = "Linear Regression"
    else:
        prediction = rf_model.predict(features)[0]
        model_used = "Random Forest"

    return {
        "model_used": model_used,
        "predicted_price": round(prediction, 2)
    }
