import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({});

async function fetchForecast(place) {
  const endpoint = new URL("https://api.open-meteo.com/v1/forecast");
  endpoint.searchParams.set("latitude", String(place.lat));
  endpoint.searchParams.set("longitude", String(place.lon));
  endpoint.searchParams.set("current", "temperature_2m,weather_code");
  endpoint.searchParams.set(
    "daily",
    "weather_code,temperature_2m_max,temperature_2m_min",
  );
  endpoint.searchParams.set("timezone", "auto");
  endpoint.searchParams.set("forecast_days", "7");
  const response = await fetch(endpoint);
  if (!response.ok) throw new Error("Forecast unavailable");
  const body = await response.json();
  const times = body.daily?.time || [];
  const days = times.map((time, index) => ({
    time,
    code: body.daily?.weather_code?.[index],
    high: body.daily?.temperature_2m_max?.[index],
    low: body.daily?.temperature_2m_min?.[index],
  }));
  console.log({fetchedAt: Date.now(),
    name: place.name || "Here",
    temp: body.current?.temperature_2m,
    high: days[0]?.high,
    low: days[0]?.low})
  return {
    fetchedAt: Date.now(),
    name: place.name || "Here",
    temp: body.current?.temperature_2m,
    high: days[0]?.high,
    low: days[0]?.low,
  };
}

const SYSTEM_PROMPT = `
    you are an AI assitant with START, PLAN, ACTION, OBESERVATION and OUTPUT states (one state at a time). 
    wait for the user prompt and first PLAN with available tools then. 
    after the planning, Take ACTION with appropriate tools and wait for OBESERVATIONs based on ACTIONs.
    once you get the OBESERVATIONs, Return the AI response based on the START prompt and OBESERVATIONs.
    
    Available tools :
    async function getWeatherDetails(place : string ) : {
        fetchedAt : Date, 
        temp : number,
        high : number,
        low : number,
    }

    it is a function that accepts the place name returns details about its weather, like fetchedAt, temp(current temp), high, low, 

    Example : 
    START 
    { "type":"user", "user" : "what is the sum of weather of bhopal and delhi" }
    { "type":"PLAN", "PLAN" : "I will call the getWeatherDetails function for bhopal" }
    { "type":"ACTION", "ACTION" : "getWeatherDetails", "input": "bhopal"  }
    { "type":"OBESERVATION", "OBESERVATION" : "10°c" }
    { "type":"PLAN", "PLAN" : "I will call the getWeatherDetails function for delhi" }
    { "type":"ACTION", "ACTION" : "getWeatherDetails", "input": "delhi"  }
    { "type":"OBESERVATION", "OBESERVATION" : "8°c" } 
    { "type":"OUTPUT", "OUTPUT":"The sum of weather of Bhopal and Delhi is 18°c " } 
`;

const USER = "what is weather for bhopal";

const chat = async () => {
    console.log("here")
    const result = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction: SYSTEM_PROMPT,
        input: USER,

        generation_config: {
        max_output_tokens: 1024,
        thinking_level: "low",
        },

    });

  console.log(result.output_text);
  console.log("here");

};

chat();
