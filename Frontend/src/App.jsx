import React, { useState, useEffect } from "react";
import axios from "axios";
import Select from 'react-select';




export default function App() {
  const currentYear = new Date().getFullYear();
  const initialState = {
    year: 2015,
    km_driven: 30000,
    fuel: "",
    seller_type: "",
    transmission: "",
    owner: "",
    mileage: 15,
    engine: "",
    max_power: 50,
    seats: "",
    name: "",
    model_type: "rf",
  };

  const [formData, setFormData] = useState(initialState);
  const [result, setResult] = useState(null);
  const [carNames, setCarNames] = useState([]);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/car-names")
      .then(res => res.json())
      .then(data => setCarNames(data.car_names))
      .catch(err => console.error("Error fetching car names:", err));
  }, []);

  const carOptions = carNames.map((car) => ({
    label: car,
    value: car
  }));

  function formatAsINRCurrency(amountInRupees) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amountInRupees);
  }


  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "seats" || name === "engine" ? parseFloat(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://127.0.0.1:8000/predict", formData);
      setResult(response.data);
    } catch (error) {
      console.error("Prediction error:", error);
      alert("Failed to get prediction.");
    }
  };

  return (

    <div className="relative min-h-screen bg-gradient-to-br from-gray-950 to-gray-900 p-[24px]">

      <h1 className="text-4xl font-bold text-center text-blue-400 mb-4 ">
        🚗 Car Resale Price Predictor (Machine Learning Model)
      </h1>
      <p className="text-lg font-medium text-blue-100 text-center mb-6">Predicting resale values your car using AI/ML models for accurate car price estimation</p>

      <form
        onSubmit={handleSubmit}
        className=" p-6 rounded-2xl  max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-6"
      >
        {/* Sliders */}
        {/* Year */}
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-100">
            Year: {formData.year}
          </label>
          <input
            type="range"
            name="year"
            min="2000"
            max={currentYear}
            value={formData.year}
            onChange={handleChange}
            className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-green-200"
            style={{
              background: `linear-gradient(to right, #05744f 0%, #05744f ${((formData.year - 2000) / (currentYear - 2000)) * 100}%, #434947 ${((formData.year - 2000) / (currentYear - 2000)) * 100}%, #434947 100%)`
            }}
          />

        </div>

        {/* KM Driven */}
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-100">
            KM Driven: {formData.km_driven} km
          </label>
          <input
            type="range"
            name="km_driven"
            min="0"
            max="400500"
            step="1000"
            value={formData.km_driven}
            onChange={handleChange}
            className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-green-200 bg-[#05744f]"
            style={{
              background: `linear-gradient(to right, #05744f 0%, #05744f ${(formData.km_driven / 400000) * 100}%, #434947 ${(formData.km_driven / 400000) * 100}%, #434947 100%)`
            }}
          />
        </div>

        {/* Mileage */}
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-100">
            Mileage: {formData.mileage} kmpl
          </label>
          <input
            type="range"
            name="mileage"
            min="5"
            max="50"
            step="0.5"
            value={formData.mileage}
            onChange={handleChange}
            className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-green-200"
            style={{
              background: `linear-gradient(to right, #05744f 0%, #05744f ${((formData.mileage - 5) / 45) * 100}%, #434947 ${((formData.mileage - 5) / 45) * 100}%, #434947 100%)`
            }}
          />

        </div>

        {/* Max Power */}
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-100">
            Max Power: {formData.max_power} bhp
          </label>
          <input
            type="range"
            name="max_power"
            min="20"
            max="300"
            step="1"
            value={formData.max_power}
            onChange={handleChange}
            className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-green-200"
            style={{
              background: `linear-gradient(to right, #05744f 0%, #05744f ${((formData.max_power - 20) / 280) * 100}%, #434947 ${((formData.max_power - 20) / 280) * 100}%, #434947 100%)`
            }}
          />
        </div>

        {/* Remaining Numeric Inputs */}
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-100">
            Engine (cc)
          </label>
          <input
            type="number"
            name="engine"
            value={formData.engine}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-200 placeholder-gray-500"
            placeholder="e.g. 1500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1 text-gray-100">
            Seats
          </label>
          <input
            type="number"
            name="seats"
            value={formData.seats}
            onChange={handleChange}
            required
            min="2"
            max="10"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-200 placeholder-gray-500"
            placeholder="e.g. 5"
          />
        </div>

        {/* Dropdown Inputs */}
        {[
          {
            name: "fuel",
            options: ["Petrol", "Diesel", "CNG", "LPG"],
          },
          {
            name: "seller_type",
            options: ["Individual", "Dealer", "Trustmark Dealer"],
          },
          {
            name: "transmission",
            options: ["Manual", "Automatic"],
          },
          {
            name: "owner",
            options: [
              "First Owner",
              "Second Owner",
              "Third Owner",
              "Fourth & Above Owner",
              "Test Drive Car",
            ],
          },
        ].map(({ name, options }) => (
          <div key={name} >
            <label className="block text-sm font-medium mb-1 capitalize text-gray-200">
              {name.replace("_", " ")}
            </label>
            <select
              name={name}
              value={formData[name]}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg  text-gray-400 cursor-pointer"
            >
              <option value="" className="bg-gray-900">Select {name.replace("_", " ")}</option>
              {options.map((opt) => (
                <option key={opt} value={opt} className="bg-gray-900 text-gray-100 cursor-pointer">
                  {opt}
                </option>
              ))}
            </select>
          </div>
        ))}


        {/* Text Input for Car Name */}
        <div className="col-span-full">
          <label className="block text-sm font-medium mb-1 text-gray-200">
            Car Name
          </label>
          <Select
            name="name"
            options={carOptions}
            value={carOptions.find(option => option.value === formData.name)}
            onChange={(selectedOption) =>
              setFormData({ ...formData, name: selectedOption?.value || '' })
            }
            placeholder="Select or type to search..."
            isClearable
            menuPlacement="top"
            className="border border-gray-300 rounded-lg"
            styles={{
              control: (base) => ({
                ...base,
                backgroundColor: 'transparent', // dark gray (bg-gray-800)
                color: '#e5e7eb', // text-gray-200
                borderColor: '#4b5563', // border-gray-600
              }),
              singleValue: (base) => ({
                ...base,
                color: '#e5e7eb',
              }),
              menu: (base) => ({
                ...base,
                backgroundColor: '#1f2937', // same as control
                color: '#e5e7eb',
              }),
              option: (base, { isFocused, isSelected }) => ({
                ...base,
                backgroundColor: isSelected
                  ? '#374151' // selected = bg-gray-700
                  : isFocused
                    ? '#4b5563' // hover = bg-gray-600
                    : '#1f2937', // default = bg-gray-800
                color: '#e5e7eb',
                cursor: 'pointer',
              }),
              placeholder: (base) => ({
                ...base,
                color: '#9ca3af', // text-gray-400
              }),
              input: (base) => ({
                ...base,
                color: '#e5e7eb',
              }),
            }}
          />

        </div>


        {/* Submit Button */}
        <div className="col-span-full">
          <button
            type="submit"
            className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
          >
            🔍 Predict Price
          </button>
        </div>

        {/* Result */}
        {result && (
          <div className="xl:absolute xl:right-18 xl:bottom-12 flex xl:flex-col justify-center gap-5 gap-x-48 xl:gap-5 xl:gap-x-5  h-50 w-52 col-span-full bg-green-200 border-[6px] border-green-700 p-4 rounded-lg mt-4">
            <p className="text-green-800 text-[17px] font-semibold text-center">
              ✅  Model Used :- <br /> {result.model_used}
            </p>
            <p className="text-green-900 font-semibold text-xl text-center">
              Predicted Price: <br /> {formatAsINRCurrency(result.predicted_price)}
            </p>


          </div>
        )}
      </form>
    </div>
  );
}
