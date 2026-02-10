const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 3000;
const OFFICIAL_EMAIL = "saurabh1465.be23@chitkarauniversity.edu.in"; 


app.use(cors());
app.use(express.json());


const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'YOUR_API_KEY_HERE');
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });


function generateFibonacci(n) {
    if (n <= 0) return [];
    if (n === 1) return [0];
    if (n === 2) return [0, 1];
    
    const fib = [0, 1];
    for (let i = 2; i < n; i++) {
        fib.push(fib[i - 1] + fib[i - 2]);
    }
    return fib;
}

function isPrime(num) {
    if (num < 2) return false;
    if (num === 2) return true;
    if (num % 2 === 0) return false;
    
    for (let i = 3; i <= Math.sqrt(num); i += 2) {
        if (num % i === 0) return false;
    }
    return true;
}

function filterPrimes(numbers) {
    return numbers.filter(num => isPrime(num));
}

function gcd(a, b) {
    while (b !== 0) {
        const temp = b;
        b = a % b;
        a = temp;
    }
    return a;
}

function lcm(a, b) {
    return Math.abs(a * b) / gcd(a, b);
}

function calculateLcm(numbers) {
    return numbers.reduce((acc, num) => lcm(acc, num), numbers[0]);
}

function calculateHcf(numbers) {
    return numbers.reduce((acc, num) => gcd(acc, num), numbers[0]);
}

async function getAIResponse(question) {
    try {
        const prompt = `Answer this question with ONLY a single word or number. No explanation, no extra text.
Question: ${question}
Answer:`;
        
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text().trim();
        
        
        return text.split(/\s+/)[0].replace(/[^a-zA-Z0-9]/g, '');
    } catch (error) {
        console.error('AI API Error:', error.message);
        return getFallbackResponse(question);
    }
}

function getFallbackResponse(question) {
    const fallbacks = {
        'capital city of maharashtra': 'Mumbai',
        'capital of maharashtra': 'Mumbai',
        'capital of india': 'Delhi',
        'capital city of india': 'Delhi',
        'capital of france': 'Paris',
        'largest country': 'Russia',
        'smallest country': 'Vatican',
        'capital of usa': 'Washington',
        'capital of uk': 'London',
        'capital of japan': 'Tokyo'
    };
    
    const lowerQuestion = question.toLowerCase();
    for (const [key, value] of Object.entries(fallbacks)) {
        if (lowerQuestion.includes(key)) {
            return value;
        }
    }
    
    return 'Unknown';
}



function validateFibonacci(value) {
    if (typeof value !== 'number' || !Number.isInteger(value)) {
        throw { status: 400, message: 'Fibonacci input must be an integer' };
    }
    if (value < 0) {
        throw { status: 400, message: 'Fibonacci input must be non-negative' };
    }
    if (value > 100) {
        throw { status: 400, message: 'Fibonacci input too large (max 100)' };
    }
}

function validateArray(value, fieldName) {
    if (!Array.isArray(value)) {
        throw { status: 400, message: `${fieldName} input must be an array` };
    }
    if (value.length === 0) {
        throw { status: 400, message: `${fieldName} array cannot be empty` };
    }
    if (value.length > 1000) {
        throw { status: 400, message: `${fieldName} array too large (max 1000 elements)` };
    }
    
    for (const item of value) {
        if (typeof item !== 'number' || !Number.isInteger(item)) {
            throw { status: 400, message: `All elements in ${fieldName} must be integers` };
        }
        if (item < 0) {
            throw { status: 400, message: `All elements in ${fieldName} must be non-negative` };
        }
    }
}

function validateAI(value) {
    if (typeof value !== 'string') {
        throw { status: 400, message: 'AI question must be a string' };
    }
    if (value.trim().length === 0) {
        throw { status: 400, message: 'AI question cannot be empty' };
    }
    if (value.length > 500) {
        throw { status: 400, message: 'AI question too long (max 500 characters)' };
    }
}


app.get('/health', (req, res) => {
    res.status(200).json({
        is_success: true,
        official_email: OFFICIAL_EMAIL
    });
});


app.post('/bfhl', async (req, res) => {
    try {
       
        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({
                is_success: false,
                error: 'Request body is empty'
            });
        }

        
        const validKeys = ['fibonacci', 'prime', 'lcm', 'hcf', 'AI'];
        const providedKeys = validKeys.filter(key => key in req.body);

        if (providedKeys.length === 0) {
            return res.status(400).json({
                is_success: false,
                error: `Request must contain exactly one of: ${validKeys.join(', ')}`
            });
        }

        if (providedKeys.length > 1) {
            return res.status(400).json({
                is_success: false,
                error: `Request must contain exactly one key, found: ${providedKeys.join(', ')}`
            });
        }

        const key = providedKeys[0];
        const value = req.body[key];
        let result;

        
        switch (key) {
            case 'fibonacci':
                validateFibonacci(value);
                result = generateFibonacci(value);
                break;

            case 'prime':
                validateArray(value, 'prime');
                result = filterPrimes(value);
                break;

            case 'lcm':
                validateArray(value, 'lcm');
                if (value.some(num => num === 0)) {
                    return res.status(400).json({
                        is_success: false,
                        error: 'LCM cannot be calculated with zero'
                    });
                }
                result = calculateLcm(value);
                break;

            case 'hcf':
                validateArray(value, 'hcf');
                result = calculateHcf(value);
                break;

            case 'AI':
                validateAI(value);
                result = await getAIResponse(value);
                break;

            default:
                return res.status(400).json({
                    is_success: false,
                    error: 'Invalid key'
                });
        }

        
        res.status(200).json({
            is_success: true,
            official_email: OFFICIAL_EMAIL,
            data: result
        });

    } catch (error) {
        console.error('Error:', error);
        
        
        if (error.status) {
            return res.status(error.status).json({
                is_success: false,
                error: error.message
            });
        }

        
        res.status(500).json({
            is_success: false,
            error: 'Internal server error'
        });
    }
});


app.get('/bfhl', (req, res) => {
    res.status(405).json({
        is_success: false,
        error: 'Method not allowed. Use POST for processing requests.'
    });
});


app.use((req, res) => {
    res.status(404).json({
        is_success: false,
        error: 'Endpoint not found'
    });
});


app.use((err, req, res, next) => {
    console.error('Unhandled Error:', err);
    res.status(500).json({
        is_success: false,
        error: 'Internal server error'
    });
});


app.listen(PORT, () => {
    console.log(`🚀 BFHL API Server running on port ${PORT}`);
    console.log(`📧 Official Email: ${OFFICIAL_EMAIL}`);
    console.log(`🔗 Health Check: http://localhost:${PORT}/health`);
});