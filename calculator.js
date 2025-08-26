let display = document.querySelector('.result');
        let expression = document.querySelector('.expression');
        let currentInput = '0';
        let previousInput = '';
        let operation = null;
        let memory = 0;
        let shouldResetDisplay = false;
        let lastResult = null;
        let isDarkTheme = true;
        let calcHistory = [];
        let currentMode = 'basic'; // Add a state variable for current mode
        let currentBase = 10; // Add a state variable for the current number base in Programmer mode

        function toggleMode() {
            const calculator = document.querySelector('.calculator');
            const toggleButton = document.querySelector('.mode-toggle');

            if (currentMode === 'basic') {
                calculator.classList.add('scientific');
                toggleButton.textContent = 'Programmer Mode';
                currentMode = 'scientific';
            } else if (currentMode === 'scientific') {
                calculator.classList.remove('scientific');
                calculator.classList.add('programmer');
                toggleButton.textContent = 'Basic Mode';
                currentMode = 'programmer';
            } else if (currentMode === 'programmer') {
                calculator.classList.remove('programmer');
                toggleButton.textContent = 'Scientific Mode';
                currentMode = 'basic';
            }

            clearAll(); // Reset display and state when changing mode
        }

        function toggleTheme() {
            const calculator = document.querySelector('.calculator');
            const themeBtn = document.querySelector('.theme-toggle');
            isDarkTheme = !isDarkTheme;
            
            calculator.classList.toggle('light-theme');
            themeBtn.textContent = isDarkTheme ? '🌙' : '☀️';
        }

        function formatNumberWithSeparators(numberString) {
            // Handle non-numeric strings like 'Error'
            if (numberString === 'Error') {
                return numberString;
            }

            // Check if the string represents an integer (potentially large)
            if (/^-?\d+$/.test(numberString)) {
                try {
                    // Use BigInt.toLocaleString for large integers
                    const bigIntValue = BigInt(numberString);
                    return bigIntValue.toLocaleString('en-US');
                } catch (e) {
                    // This catch block should ideally not be hit for valid integer strings that fit within BigInt capacity.
                    // If it is, there might be an unexpected issue, but we'll fall back to showing the raw string or a simple format.
                    console.error("Error formatting large integer with BigInt:", e);
                    // Fallback: simply return the string or apply basic comma formatting without parseFloat
                    return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
                }
            } else {
                // For floating-point numbers, use parseFloat and standard toLocaleString
                const num = parseFloat(numberString);
                if (!isNaN(num)) {
                    // Note: Formatting floating-point numbers with very high precision might still have limits based on standard Number type.
                    return num.toLocaleString('en-US');
                }
            }

            // Fallback for any other unexpected cases
            return numberString;
        }

        function updateDisplay() {
            // Ensure currentInput is treated as a string when formatting
            display.textContent = formatNumberWithSeparators(String(currentInput));
            expression.textContent = previousInput + (operation ? ' ' + operation : '');
        }

        function appendNumber(number) {
            // Ensure input is treated as a string
            const numberStr = String(number);

            if (shouldResetDisplay) {
                currentInput = numberStr;
                shouldResetDisplay = false;
            } else {
                // In programmer mode, handle hexadecimal input
                if (currentMode === 'programmer') {
                    const validDigits = '0123456789ABCDEF'.slice(0, currentBase);
                    if (validDigits.includes(numberStr.toUpperCase())) {
                        // Append the digit, handling initial '0'
                        if (currentInput === '0' && numberStr === '0') {
                            // Keep '0'
                        } else if (currentInput === '0') {
                            currentInput = numberStr;
                        } else {
                            currentInput += numberStr;
                        }
                    }
                } else {
                    // Append the digit, handling initial '0'
                    if (currentInput === '0' && numberStr === '0') {
                        // Keep '0'
                    } else if (currentInput === '0') {
                        currentInput = numberStr;
                    } else {
                        currentInput += numberStr;
                    }
                }
            }
            // Update display after appending the number
            updateDisplay();
        }

        function appendDecimal() {
             if (shouldResetDisplay) {
                currentInput = '0.';
                shouldResetDisplay = false;
            } else if (!currentInput.includes('.') && currentMode !== 'programmer') { // Prevent decimal in programmer mode
                currentInput += '.';
            }
            updateDisplay();
        }

        function appendOperator(op) {
            if (operation !== null) {
                calculate();
            }
            previousInput = currentInput;
            operation = op;
            shouldResetDisplay = true;
            updateDisplay();
        }

        function calculateFunction(func) {
            const num = parseFloat(currentInput);
            let result;

            switch (func) {
                case 'sin':
                    result = Math.sin(num * Math.PI / 180);
                    break;
                case 'cos':
                    result = Math.cos(num * Math.PI / 180);
                    break;
                case 'tan':
                    result = Math.tan(num * Math.PI / 180);
                    break;
                case 'asin':
                    result = Math.asin(num) * 180 / Math.PI;
                    break;
                case 'acos':
                    result = Math.acos(num) * 180 / Math.PI;
                    break;
                case 'atan':
                    result = Math.atan(num) * 180 / Math.PI;
                    break;
                case 'log':
                    result = Math.log10(num);
                    break;
                case 'ln':
                    result = Math.log(num);
                    break;
                case 'sqrt':
                    result = Math.sqrt(num);
                    break;
                case 'square':
                    result = num * num;
                    break;
                case 'cube':
                    result = num * num * num;
                    break;
                case 'factorial':
                    result = factorial(num);
                    break;
                case 'pi':
                    result = Math.PI;
                    break;
                case 'exp':
                    result = Math.exp(num);
                    break;
                case 'sinh':
                    result = Math.sinh(num);
                    break;
                case 'cosh':
                    result = Math.cosh(num);
                    break;
                case 'tanh':
                    result = Math.tanh(num);
                    break;
                case 'mod':
                    result = num % parseFloat(prompt('Enter modulus:'));
                    break;
                case 'pow':
                    result = Math.pow(num, parseFloat(prompt('Enter power:')));
                    break;
            }

            if (isNaN(result) || !isFinite(result)) {
                currentInput = 'Error';
            } else {
                currentInput = result.toString();
            }
            updateDisplay();
        }

        function factorial(n) {
            if (n < 0 || !Number.isInteger(n)) return 'Error';
            if (n === 0 || n === 1) return 1;
            let result = 1;
            for (let i = 2; i <= n; i++) {
                result *= i;
            }
            return result;
        }

        function calculate() {
            if (operation === null || shouldResetDisplay) return;

            // Use BigInt for large integer calculations
            const prevStr = previousInput;
            const currentStr = currentInput;

            let result;

            try {
                // Check if numbers are likely large integers
                const isLargeInteger = (str) => /^-?\d+$/.test(str) && (str.length > 15 || Math.abs(parseFloat(str)) > Number.MAX_SAFE_INTEGER);

                let prev, current;

                if (isLargeInteger(prevStr) && isLargeInteger(currentStr)) {
                    prev = BigInt(prevStr);
                    current = BigInt(currentStr);

                    switch (operation) {
                        case '+':
                            result = prev + current;
                            break;
                        case '-':
                            result = prev - current;
                            break;
                        case '*':
                            result = prev * current;
                            break;
                        case '/':
                            // BigInt division truncates towards zero
                            if (current === 0n) {
                                result = 'Error';
                            } else {
                                result = prev / current;
                            }
                            break;
                        case '%':
                             // Modulo for BigInt
                            if (current === 0n) {
                                result = 'Error';
                            } else {
                                result = prev % current;
                            }
                            break;
                        default:
                            result = 'Error'; // Unsupported operation for BigInt
                    }
                    if (result !== 'Error') result = result.toString(); // Convert BigInt result back to string

                } else {
                    // Fallback to floating-point for decimals or smaller numbers
                    prev = parseFloat(prevStr);
                    current = parseFloat(currentStr);

                    switch (operation) {
                        case '+':
                            result = prev + current;
                            break;
                        case '-':
                            result = prev - current;
                            break;
                        case '*':
                            result = prev * current;
                            break;
                        case '/':
                            if (current === 0) {
                                result = 'Error';
                            } else {
                                result = prev / current;
                            }
                            break;
                        case '%':
                            result = (prev * current) / 100; // Original percentage logic
                            break;
                        default:
                             // Attempting scientific functions on non-numeric values could land here
                            result = 'Error';
                    }
                     if (result !== 'Error' && typeof result === 'number') result = result.toString(); // Convert number result to string
                }


            } catch (e) {
                console.error(e);
                result = 'Error';
            }

            if (result === 'Error') {
                currentInput = 'Error';
            } else {
                currentInput = result;
                lastResult = parseFloat(result); // Store as number if possible for memory functions
                addToHistory(`${previousInput} ${operation} ${currentStr}`, result);
            }
            operation = null;
            shouldResetDisplay = true;
            updateDisplay();
        }

        function clearAll() {
            currentInput = '0';
            previousInput = '';
            operation = null;
            shouldResetDisplay = false;
            currentBase = 10; // Reset base to decimal on clear all
            updateDisplay();
        }

        function clearEntry() {
            currentInput = '0';
            shouldResetDisplay = false;
            updateDisplay();
        }

        function memoryAdd() {
            // Check if currentInput can be safely converted to Number or needs BigInt handling
            const num = parseFloat(currentInput);
            if (!isNaN(num) && Math.abs(num) <= Number.MAX_SAFE_INTEGER) {
                memory += num;
            } else if (/^-?\d+$/.test(currentInput)) {
                 try {
                    memory += BigInt(currentInput);
                 } catch (e) {
                    console.error("Memory Add Error with BigInt:", e);
                    // Handle potential BigInt overflow or error if needed
                 }
            } else {
                 console.warn("Memory Add: Cannot add non-integer or extremely large number to memory");
                 // Optionally display an error to the user
            }
        }

        function memorySubtract() {
             const num = parseFloat(currentInput);
            if (!isNaN(num) && Math.abs(num) <= Number.MAX_SAFE_INTEGER) {
                memory -= num;
            } else if (/^-?\d+$/.test(currentInput)) {
                 try {
                    memory -= BigInt(currentInput);
                 } catch (e) {
                    console.error("Memory Subtract Error with BigInt:", e);
                 }
            } else {
                 console.warn("Memory Subtract: Cannot subtract non-integer or extremely large number from memory");
            }
        }

        function memoryStore() {
             const num = parseFloat(currentInput);
            if (!isNaN(num) && Math.abs(num) <= Number.MAX_SAFE_INTEGER) {
                memory = num;
            } else if (/^-?\d+$/.test(currentInput)) {
                 try {
                    memory = BigInt(currentInput);
                 } catch (e) {
                    console.error("Memory Store Error with BigInt:", e);
                 }
            } else {
                 console.warn("Memory Store: Cannot store non-integer or extremely large number in memory");
            }
        }

        function memoryRecall() {
            // Recall should return the memory value, handling both Number and BigInt
            if (typeof memory === 'bigint') {
                currentInput = memory.toString();
            } else {
                 currentInput = memory.toString();
            }
            updateDisplay();
        }

        function memoryClear() {
            memory = 0;
        }

        function addToHistory(expression, result) {
            if (result !== 'Error') {
                calcHistory.unshift(`${expression} = ${result}`);
                if (calcHistory.length > 10) calcHistory.pop();
                updateHistoryPanel();
            }
        }

        function updateHistoryPanel() {
            const historyList = document.querySelector('.history-list');
            historyList.innerHTML = calcHistory.map(item => 
                `<div class="history-item">${item}</div>`
            ).join('');
        }

        // Keyboard support
        document.addEventListener('keydown', (event) => {
            const key = event.key;
            
            if (/[0-9]/.test(key)) {
                appendNumber(key);
            } else if (key === '.') {
                appendDecimal();
            } else if (['+', '-', '*', '/', '%'].includes(key)) {
                appendOperator(key);
            } else if (key === 'Enter' || key === '=') {
                calculate();
            } else if (key === 'Escape') {
                clearAll();
            } else if (key === 'Backspace') {
                backspace(); // Use backspace function for backspace key
            }
        });

        function convertToBase(base) {
            // Convert from current base to target base using BigInt for large numbers
            const numStr = currentInput;
            let decimalNum;

            try {
                 if (currentBase === 10 && /^-?\d+$/.test(numStr)) {
                    // If current is decimal integer, parse as BigInt
                     decimalNum = BigInt(numStr);
                 } else if (currentBase !== 10) {
                    // If current is not decimal, parse as BigInt from its base
                    decimalNum = BigInt('0x' + numStr); // parseInt with base 16 for hex, need to handle others

                    // More robust base conversion to BigInt
                     if (currentBase === 2) decimalNum = BigInt('0b' + numStr);
                     else if (currentBase === 8) decimalNum = BigInt('0o' + numStr);
                     else if (currentBase === 10) decimalNum = BigInt(numStr); // Should be caught by first case, but for completeness
                     else if (currentBase === 16) decimalNum = BigInt('0x' + numStr);
                     else throw new Error("Unsupported current base for BigInt conversion");

                 } else {
                    // For decimal floating point numbers, use parseFloat
                    decimalNum = parseFloat(numStr);
                     if (isNaN(decimalNum)) throw new Error("Invalid number for conversion");
                 }

                let result;
                if (typeof decimalNum === 'bigint') {
                    result = decimalNum.toString(base).toUpperCase();
                } else if (typeof decimalNum === 'number' && Number.isFinite(decimalNum)){
                     // Handle conversion for regular numbers
                     result = decimalNum.toString(base).toUpperCase();
                } else {
                     throw new Error("Conversion not possible");
                }

                currentInput = result;
                currentBase = base;

            } catch (e) {
                console.error("Conversion Error:", e);
                currentInput = 'Error';
            }
            updateDisplay();
        }

        function backspace() {
            currentInput = currentInput.slice(0, -1);
            if (currentInput === '') {
                currentInput = '0';
            }
            updateDisplay();
        }