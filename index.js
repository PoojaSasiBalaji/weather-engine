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

async function main() {
  const orders = await loadOrders();

  const weatherData = await Promise.all(
    orders.map(o => fetchWeather(o.city))
  );

  const updated = orders.map((o, i) =>
    processOrder(o, weatherData[i])
  );

  await saveOrders(updated);

  console.log("✅ Done bro check orders_updated.json");
}

main();