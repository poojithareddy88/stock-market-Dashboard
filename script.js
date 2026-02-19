const API_KEY = "demo";
const BASE_URL = "https://www.alphavantage.co/query";

async function fetchStock() {
    const symbol = document.getElementById("symbolInput").value.trim().toUpperCase();
    const errorMessage = document.getElementById("errorMessage");
    const stockCard = document.getElementById("stockCard");

    if (!symbol) {
        errorMessage.textContent = "Please enter a stock symbol.";
        stockCard.style.display = "none";
        return;
    }

    try {
        errorMessage.textContent = "";

        const response = await fetch(
            `${BASE_URL}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${API_KEY}`
        );

        const data = await response.json();

        if (!data["Global Quote"] || !data["Global Quote"]["01. symbol"]) {
            throw new Error("Stock not found");
        }

        const quote = data["Global Quote"];

        const price = parseFloat(quote["05. price"]);
        const change = parseFloat(quote["09. change"]);
        const percent = quote["10. change percent"];
        const time = new Date().toLocaleString();

        document.getElementById("stockSymbol").textContent = symbol;
        
        animateValue("stockPrice", 0, price, 800);

        const changeElement = document.getElementById("stockChange");
        changeElement.textContent = (change >= 0 ? "+" : "") + change.toFixed(2);
        changeElement.className = "value " + (change >= 0 ? "positive" : "negative");

        const percentElement = document.getElementById("stockPercent");
        percentElement.textContent = percent;
        percentElement.className = "value " + (change >= 0 ? "positive" : "negative");

        document.getElementById("stockTime").textContent = time;

        stockCard.style.display = "block";
        
        drawMiniChart(change >= 0);

    } catch (error) {
        errorMessage.textContent = "Error fetching stock data. Try again.";
        stockCard.style.display = "none";
    }
}

function animateValue(id, start, end, duration) {
    const element = document.getElementById(id);
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = current.toFixed(2);
    }, 16);
}

function drawMiniChart(isPositive) {
    const canvas = document.getElementById('miniChart');
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    ctx.clearRect(0, 0, width, height);
    
    const points = 20;
    const data = [];
    
    for (let i = 0; i < points; i++) {
        const trend = isPositive ? i * 2 : -i * 2;
        const noise = Math.random() * 20 - 10;
        data.push(50 + trend + noise);
    }
    
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    if (isPositive) {
        gradient.addColorStop(0, 'rgba(46, 204, 113, 0.5)');
        gradient.addColorStop(1, 'rgba(46, 204, 113, 0.05)');
    } else {
        gradient.addColorStop(0, 'rgba(231, 76, 60, 0.5)');
        gradient.addColorStop(1, 'rgba(231, 76, 60, 0.05)');
    }
    
    ctx.beginPath();
    ctx.moveTo(0, height);
    
    for (let i = 0; i < data.length; i++) {
        const x = (i / (data.length - 1)) * width;
        const y = height - data[i];
        
        if (i === 0) {
            ctx.lineTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }
    
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(0, height - data[0]);
    
    for (let i = 1; i < data.length; i++) {
        const x = (i / (data.length - 1)) * width;
        const y = height - data[i];
        ctx.lineTo(x, y);
    }
    
    ctx.strokeStyle = isPositive ? '#2ecc71' : '#e74c3c';
    ctx.lineWidth = 3;
    ctx.stroke();
}
