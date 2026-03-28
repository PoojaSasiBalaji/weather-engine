require("dotenv").config();
const axios = require("axios");
const fs = require("fs-extra");

const API_KEY = process.env.API_KEY;
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

async function loadOrders() {
  return await fs.readJson("orders.json");
}

async function saveOrders(data) {
  await fs.writeJson("orders_updated.json", data, { spaces: 2 });
}

async function fetchWeather(city) {
  try {
    const res = await axios.get(BASE_URL, {
      params: { q: city, appid: API_KEY }
    });
    return res.data.weather[0].main;
  } catch (err) {
    console.log(`Error for city: ${city}`);
    return null;
  }
}

function generateMessage(customer, city, weather) {
  return `Hi ${customer}, your order to ${city} is delayed due to ${weather.toLowerCase()}. Thanks for your patience!`;
}

function processOrder(order, weather) {
  const delay = ["Rain", "Snow", "Extreme"];

  if (weather && delay.includes(weather)) {
    order.status = "Delayed";
    order.message = generateMessage(order.customer, order.city, weather);
  } else if (weather) {
    order.status = "On Time";
  } else {
    order.status = "Error";
  }

  return order;
}

const express = require("express");
const app = express();

app.get("/", async (req, res) => {
  await main();
  res.send("✅ Weather processing completed");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Server running on port " + PORT));