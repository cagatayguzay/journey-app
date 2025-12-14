const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

app.post("/api/getsession", async (req, res) => {
  try {
    const r = await axios.post(
      "https://v2-api.obilet.com/api/client/getsession",
      req.body,
      {
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Basic JEcYcEMyantZV095WVc3G2JtVjNZbWx1",
        }
      }
    );
    res.json(r.data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/location/getbuslocations", async (req, res) => {
  try {
    const r = await axios.post(
      "https://v2-api.obilet.com/api/location/getbuslocations",
      req.body,
      {
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Basic JEcYcEMyantZV095WVc3G2JtVjNZbWx1",
        }
      }
    );

    // console.log("Lokasyon:", r.data.data?.length);

    res.json(r.data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/journey/getbusjourneys", async (req, res) => {
  try {
    const r = await axios.post(
      "https://v2-api.obilet.com/api/journey/getbusjourneys",
      req.body,
      {
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Basic JEcYcEMyantZV095WVc3G2JtVjNZbWx1",
        }
      }
    );

    // console.log("Bus toplam:", r.data.data?.length);

    res.json(r.data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.listen(3001, () => {
  console.log("Server is running on port 3001");
});