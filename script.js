class Calculator {
    constructor(historyElement, currentElement) {
        this.historyElement = historyElement;
        this.currentElement = currentElement;
        this.isDegrees = true; // Use degrees by default
        this.savedMemories = JSON.parse(localStorage.getItem('calcMemory')) || [];
        this.clear();
    }

    clear() {
        this.currentOperand = '0';
        this.history = '';
        this.expression = '';
        this.shouldResetScreen = false;
        this.updateDisplay();
    }

    clearEntry() {
        this.currentOperand = '0';
        this.updateDisplay();
    }

    delete() {
        if (this.currentOperand === '0' || this.currentOperand === 'Cálculo Inválido') return;
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
        if (this.currentOperand === '') this.currentOperand = '0';
        this.updateDisplay();
    }

    appendNumber(number) {
        if (this.currentOperand === 'Cálculo Inválido') this.clear();
        if (this.shouldResetScreen) {
            this.currentOperand = number.toString();
            this.shouldResetScreen = false;
        } else {
            if (number === '.' && this.currentOperand.includes('.')) return;
            if (this.currentOperand === '0' && number !== '.') {
                this.currentOperand = number.toString();
            } else {
                this.currentOperand += number.toString();
            }
        }
        this.updateDisplay();
    }

    appendPi() {
        this.currentOperand = Math.PI.toString();
        this.shouldResetScreen = true;
        this.updateDisplay();
    }

    appendE() {
        this.currentOperand = Math.E.toString();
        this.shouldResetScreen = true;
        this.updateDisplay();
    }

    toggleSign() {
        if (this.currentOperand === 'Cálculo Inválido' || this.currentOperand === '0') return;
        if (this.currentOperand.startsWith('-')) {
            this.currentOperand = this.currentOperand.slice(1);
        } else {
            this.currentOperand = '-' + this.currentOperand;
        }
        this.updateDisplay();
    }

    appendParen(paren) {
        // Simple append to expression for parens
        this.expression += (this.shouldResetScreen ? '' : this.currentOperand) + paren;
        this.history = this.expression;
        this.currentOperand = '0';
        this.shouldResetScreen = true;
        this.updateDisplay();
    }

    chooseOperation(operation, displayOp) {
        if (this.currentOperand === 'Cálculo Inválido') return;
        
        let opToAppend = displayOp;
        let actualVal = this.currentOperand;
        
        if(this.currentOperand !== '') {
            this.expression += actualVal + operation;
            this.history += actualVal + ' ' + displayOp + ' ';
        } else if (this.expression !== '') {
            // Change operation
            let lastChar = this.expression.slice(-1);
            if('+-*/%^'.includes(lastChar)) {
                 this.expression = this.expression.slice(0, -1) + operation;
                 this.history = this.history.slice(0, -3) + ' ' + displayOp + ' ';
            }
        }
        
        this.currentOperand = '';
        this.shouldResetScreen = true;
        this.updateDisplay();
    }
    
    // Immediate mathematical functions (like sin, cos, √) that act on current operand
    computeImmediate(funcName) {
        if(this.currentOperand === 'Cálculo Inválido' || this.currentOperand === '') return;
        let val = parseFloat(this.currentOperand);
        let result;
        
        // Helper to handle radians/degrees
        let rad = this.isDegrees ? val * (Math.PI / 180) : val;

        try {
            switch(funcName) {
                case 'sin':
                    result = Math.sin(rad);
                    break;
                case 'cos':
                    result = Math.cos(rad);
                    break;
                case 'tan':
                    result = Math.tan(rad);
                    break;
                case 'log':
                    if (val <= 0) throw new Error("Invalid input");
                    result = Math.log10(val);
                    break;
                case 'ln':
                    if (val <= 0) throw new Error("Invalid input");
                    result = Math.log(val);
                    break;
                case 'square':
                    result = Math.pow(val, 2);
                    break;
                case 'cube':
                    result = Math.pow(val, 3);
                    break;
                case 'sqrt':
                    if (val < 0) throw new Error("Invalid input");
                    result = Math.sqrt(val);
                    break;
                case 'cbrt':
                    result = Math.cbrt(val);
                    break;
                case 'inverse':
                    if (val === 0) throw new Error("Div by 0");
                    result = 1 / val;
                    break;
                case 'abs':
                    result = Math.abs(val);
                    break;
                case 'exp':
                    result = Math.exp(val);
                    break;
                case 'factorial':
                    if (val < 0 || !Number.isInteger(val)) throw new Error("Invalid input");
                    result = this.factorial(val);
                    break;
                case 'percent':
                    result = val / 100;
                    break;
                default:
                    return;
            }
            
            // Fix small precision issues
            result = parseFloat(result.toPrecision(12));
            this.saveToHistory(`${funcName}(${val})`, result);
            this.currentOperand = result.toString();
            this.shouldResetScreen = true;
            this.updateDisplay();
            
        } catch (e) {
            this.currentOperand = 'Cálculo Inválido';
            this.updateDisplay();
            this.shouldResetScreen = true;
        }
    }

    factorial(n) {
        if (n === 0 || n === 1) return 1;
        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }

    compute() {
        if (this.expression === '' && this.currentOperand === '') return;
        
        let expressionToEval = this.expression;
        if(this.currentOperand !== '') {
            expressionToEval += this.currentOperand;
        }
        
        try {
            // Replace custom operators with JS counterparts before evaluating
            let jsExpression = expressionToEval
                .replace(/×/g, '*')
                .replace(/÷/g, '/')
                .replace(/\^/g, '**');

            // Using simple strict Function constructor as a safer eval replacement
            let result = new Function('return ' + jsExpression)();
            
            if (typeof result !== 'number' || !isFinite(result)) {
                throw new Error("Invalid Result");
            }
            
            // Format to avoid floating point issues like 0.1+0.2
            result = parseFloat(result.toPrecision(12));
            
            this.saveToHistory(this.history || expressionToEval, result);

            this.history = '';
            this.expression = '';
            this.currentOperand = result.toString();
            this.shouldResetScreen = true;
            this.updateDisplay();
            
        } catch (e) {
            this.currentOperand = 'Cálculo Inválido';
            this.history = '';
            this.expression = '';
            this.shouldResetScreen = true;
            this.updateDisplay();
        }
    }

    updateDisplay() {
        // Format large numbers simply
        let displayValue = this.currentOperand;
        if (displayValue !== 'Cálculo Inválido' && displayValue !== 'NaN') {
           const floatVal = parseFloat(this.currentOperand);
           if (!isNaN(floatVal) && this.currentOperand.length > 12) {
               // Prevent sci notation if not necessary but limit length
               if(this.currentOperand.includes('.')) {
                    // It's a float, trim decimals
                    const parts = this.currentOperand.split('.');
                    if(parts[0].length < 10) {
                        displayValue = floatVal.toPrecision(10).replace(/0+$/, '').replace(/\.$/, '');
                    }
               }
           }
        }
        
        this.currentElement.innerText = displayValue;
        this.historyElement.innerText = this.history;
    }
    
    toggleDegRad() {
        this.isDegrees = !this.isDegrees;
        return this.isDegrees ? 'DEG' : 'RAD';
    }

    saveToHistory(expression, result) {
        if (!expression || expression === '') return;
        this.savedMemories.push({ expression, result });
        if(this.savedMemories.length > 20) this.savedMemories.shift(); // Keep last 20
        localStorage.setItem('calcMemory', JSON.stringify(this.savedMemories));
        if(this.renderHistory) this.renderHistory();
    }
}

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    const historyElement = document.getElementById('history');
    const currentElement = document.getElementById('current');
    const toggleBtn = document.getElementById('rad-deg-toggle');
    
    const toggleHistoryBtn = document.getElementById('history-toggle');
    const closeHistoryBtn = document.getElementById('close-history');
    const historyPanel = document.getElementById('history-panel');
    const historyList = document.getElementById('history-list');
    const clearHistoryBtn = document.getElementById('clear-history');
    
    const calculator = new Calculator(historyElement, currentElement);

    function renderHistory() {
        historyList.innerHTML = '';
        calculator.savedMemories.forEach((item) => {
            const div = document.createElement('div');
            div.className = 'history-item';
            div.innerHTML = `<div class="hist-expr">${item.expression} =</div><div class="hist-res">${item.result}</div>`;
            div.addEventListener('click', () => {
                calculator.currentOperand = item.result.toString();
                calculator.history = '';
                calculator.expression = '';
                calculator.shouldResetScreen = true;
                calculator.updateDisplay();
                historyPanel.classList.remove('active');
            });
            historyList.prepend(div);
        });
    }

    calculator.renderHistory = renderHistory;
    renderHistory();

    toggleHistoryBtn.addEventListener('click', () => {
        historyPanel.classList.add('active');
    });

    closeHistoryBtn.addEventListener('click', () => {
        historyPanel.classList.remove('active');
    });

    clearHistoryBtn.addEventListener('click', () => {
        calculator.savedMemories = [];
        localStorage.removeItem('calcMemory');
        renderHistory();
    });

    // Event Delegation for Buttons
    document.querySelector('.keypad').addEventListener('click', (e) => {
        if (!e.target.matches('button') && !e.target.parentElement.matches('button')) return;
        
        const target = e.target.matches('button') ? e.target : e.target.parentElement;
        const action = target.getAttribute('data-action');
        const value = target.getAttribute('data-value');

        if (value) {
            calculator.appendNumber(value);
        } else if (action) {
            switch (action) {
                // Formatting modifiers
                case 'add': calculator.chooseOperation('+', '+'); break;
                case 'subtract': calculator.chooseOperation('-', '-'); break;
                case 'multiply': calculator.chooseOperation('*', '×'); break;
                case 'divide': calculator.chooseOperation('/', '÷'); break;
                case 'mod': calculator.chooseOperation('%', 'mod'); break;
                case 'power': calculator.chooseOperation('**', '^'); break;
                
                // Constants
                case 'pi': calculator.appendPi(); break;
                case 'e': calculator.appendE(); break;
                
                // Sign
                case 'toggle-sign': calculator.toggleSign(); break;
                
                // Parentheses
                case 'open-paren': calculator.appendParen('('); break;
                case 'close-paren': calculator.appendParen(')'); break;

                // Immediate execution functions
                case 'sin': case 'cos': case 'tan': 
                case 'log': case 'ln': 
                case 'square': case 'cube': case 'sqrt': case 'cbrt':
                case 'inverse': case 'abs': case 'exp': case 'factorial':
                case 'percent':
                    calculator.computeImmediate(action);
                    break;
                    
                // Controls
                case 'clear-all': calculator.clear(); break;
                case 'clear-entry': calculator.clearEntry(); break;
                case 'delete': calculator.delete(); break;
                case 'calculate': calculator.compute(); break;
            }
        }
    });
    
    toggleBtn.addEventListener('click', () => {
        const newState = calculator.toggleDegRad();
        toggleBtn.innerText = newState;
    });
    
    // Basic Keyboard Support
    window.addEventListener('keydown', (e) => {
        if (e.key >= '0' && e.key <= '9' || e.key === '.') {
            calculator.appendNumber(e.key);
        } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/' || e.key === '%') {
            let displayOp = e.key;
            if(e.key === '*') displayOp = '×';
            if(e.key === '/') displayOp = '÷';
            calculator.chooseOperation(e.key, displayOp);
        } else if (e.key === 'Enter' || e.key === '=') {
            e.preventDefault();
            calculator.compute();
        } else if (e.key === 'Backspace') {
            calculator.delete();
        } else if (e.key === 'Escape') {
            calculator.clear();
        } else if (e.key === '(' || e.key === ')') {
            calculator.appendParen(e.key);
        }
    });
});
