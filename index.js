require("dotenv").config();
const axios = require("axios");
const fs = require("fs-extra");

// 🔐 API Key
const API_KEY = process.env.API_KEY;
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

// 📂 Load orders
async function loadOrders() {
  return await fs.readJson("orders.json");
}

// 💾 Save updated orders
async function saveOrders(data) {
  await fs.writeJson("orders_updated.json", data, { spaces: 2 });
}

// 🌦️ Fetch weather
async function fetchWeather(city) {
  try {
    const res = await axios.get(BASE_URL, {
      params: {
        q: city,
        appid: API_KEY,
        units: "metric"
      }
    });

    return res.data.weather[0].main;

  } catch (err) {
    console.log(`Error for city: ${city}`);
    return null;
  }
}

// 🤖 Generate apology message
function generateMessage(customer, city, weather) {
  return `Hi ${customer}, your order to ${city} is delayed due to ${weather.toLowerCase()}. We appreciate your patience!`;
}

// 🧠 Decision logic
function processOrder(order, weather) {
  const delayConditions = ["Rain", "Snow", "Extreme"];

  if (weather && delayConditions.includes(weather)) {
    order.status = "Delayed";
    order.message = generateMessage(order.customer, order.city, weather);
  } else if (weather) {
    order.status = "On Time";
  } else {
    order.status = "Error";
  }

  return order;
}

// ⚡ Main execution
async function main() {
  const orders = await loadOrders();

  const weatherResults = await Promise.all(
    orders.map(order => fetchWeather(order.city))
  );

  const updatedOrders = orders.map((order, index) =>
    processOrder(order, weatherResults[index])
  );

  await saveOrders(updatedOrders);

  console.log("✅ Done bro check orders_updated.json");
}

// 🌐 EXPRESS SERVER (IMPORTANT FOR RENDER)
const express = require("express");
const app = express();

app.get("/", async (req, res) => {
  try {
    await main();
    res.send("✅ Weather processing completed");
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal Server Error");
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("🚀 Server running on port " + PORT));
