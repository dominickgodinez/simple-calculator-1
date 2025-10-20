class Calculator {
    constructor() {
        this.display = document.getElementById("display");
        this.memoryIndicator = document.getElementById("memory-indicator");
        this.currentValue = "";
        this.memory = 0;
        this.init();
    }

    init() {
        document.addEventListener("keydown", this.handleKeyboard.bind(this));
        this.display.focus();
    }

    handleKeyboard(e) {
        switch(e.key) {
            case "Enter":
                e.preventDefault();
                this.calculate();
                break;
            case "Escape":
                this.clear();
                break;
            case "Backspace":
                this.backspace();
                break;
            default:
                if (/[\d+\-*/.()\%^]/.test(e.key)) {
                    this.append(
                        e.key === "*" ? "×" :
                        e.key === "/" ? "÷" :
                        e.key
                    );
                }
        }
    }

    append(value) {
        // Prevent multiple decimal points in a number
        if (value === "." && this.currentValue.split(/[+\-*/()^%]/).pop().includes(".")) {
            return;
        }
        
        // Prevent consecutive operators
        if ("+-×÷^%".includes(value) && "+-×÷^%".includes(this.currentValue.slice(-1))) {
            return;
        }
        
        this.currentValue += value;
        this.display.value = this.currentValue;
    }

    calculate() {
        if (!this.currentValue) return;
        
        try {
            let expression = this.currentValue
                .replace(/×/g, "*")
                .replace(/÷/g, "/")
                .replace(/π/g, Math.PI)
                .replace(/\be\b/g, Math.E);
            
            expression = this.handlePowerOperator(expression);
            
            if (!this.hasBalancedParentheses(expression)) {
                throw new Error("Unbalanced parentheses");
            }
            
            const result = this.evaluateExpression(expression);
            
            if (!isFinite(result)) {
                throw new Error("Invalid result");
            }
            
            const roundedResult = Math.round(result * 1e9) / 1e9;
            this.currentValue = roundedResult.toString();
            this.display.value = this.currentValue;
            
        } catch (error) {
            this.displayError();
        }
    }

    handlePowerOperator(expression) {
        while (expression.includes("^")) {
            const match = expression.match(/(-?\d*\.?\d+)\^(-?\d*\.?\d+)/);
            if (!match) break;
            const result = Math.pow(parseFloat(match[1]), parseFloat(match[2]));
            expression = expression.replace(match[0], result);
        }
        return expression;
    }

    hasBalancedParentheses(expression) {
        let count = 0;
        for (const char of expression) {
            if (char === "(") count++;
            if (char === ")") count--;
            if (count < 0) return false;
        }
        return count === 0;
    }

    evaluateExpression(expression) {
        return Function('"use strict";return(' + expression + ")")();
    }

    squareRoot() {
        if (!this.currentValue) return;
        try {
            // If there's an expression, calculate it first
            if (/[+\-×÷^%()]/.test(this.currentValue)) {
                this.calculate();
                // If calculate failed, currentValue will be empty after error clears
                if (!this.currentValue || this.display.value === "Error") return;
            }
            const num = parseFloat(this.currentValue);
            if (isNaN(num)) throw new Error("Invalid number");
            if (num < 0) throw new Error("Cannot calculate square root of negative number");
            const result = Math.sqrt(num);
            this.currentValue = result.toString();
            this.display.value = this.currentValue;
        } catch (error) {
            this.displayError();
        }
    }

    square() {
        if (!this.currentValue) return;
        try {
            // If there's an expression, calculate it first
            if (/[+\-×÷^%()]/.test(this.currentValue)) {
                this.calculate();
                // If calculate failed, currentValue will be empty after error clears
                if (!this.currentValue || this.display.value === "Error") return;
            }
            const num = parseFloat(this.currentValue);
            if (isNaN(num)) throw new Error("Invalid number");
            const result = num * num;
            this.currentValue = result.toString();
            this.display.value = this.currentValue;
        } catch (error) {
            this.displayError();
        }
    }

    factorial() {
        if (!this.currentValue) return;
        try {
            // If there's an expression, calculate it first
            if (/[+\-×÷^%()]/.test(this.currentValue)) {
                this.calculate();
                // If calculate failed, currentValue will be empty after error clears
                if (!this.currentValue || this.display.value === "Error") return;
            }
            const num = parseInt(this.currentValue);
            if (isNaN(num)) throw new Error("Invalid number");
            if (num < 0) throw new Error("Cannot calculate factorial of negative number");
            if (num > 170) throw new Error("Number too large");
            let result = 1;
            for (let i = 2; i <= num; i++) {
                result *= i;
            }
            this.currentValue = result.toString();
            this.display.value = this.currentValue;
        } catch (error) {
            this.displayError();
        }
    }

    memoryStore() {
        if (!this.currentValue) return;
        try {
            this.memory = parseFloat(this.currentValue);
            this.memoryIndicator.classList.add("active");
        } catch (error) {}
    }

    memoryRecall() {
        if (this.memory !== 0) {
            this.currentValue = this.memory.toString();
            this.display.value = this.currentValue;
        }
    }

    memoryAdd() {
        if (!this.currentValue) return;
        try {
            this.memory += parseFloat(this.currentValue);
            this.memoryIndicator.classList.add("active");
        } catch (error) {}
    }

    memoryClear() {
        this.memory = 0;
        this.memoryIndicator.classList.remove("active");
    }

    clear() {
        this.currentValue = "";
        this.display.value = "";
    }

    backspace() {
        this.currentValue = this.currentValue.slice(0, -1);
        this.display.value = this.currentValue;
    }

    toggleSign() {
        if (!this.currentValue) return;
        const match = this.currentValue.match(/(-?\d*\.?\d+)$/);
        if (match) {
            const lastNumber = match[1];
            const newNumber = lastNumber.startsWith("-") ? 
                lastNumber.slice(1) : "-" + lastNumber;
            this.currentValue = this.currentValue.slice(0, -lastNumber.length) + newNumber;
            this.display.value = this.currentValue;
        }
    }

    insertConstant(constant) {
        this.append(constant);
    }

    displayError() {
        this.display.value = "Error";
        setTimeout(() => this.clear(), 1500);
    }
}

window.addEventListener("DOMContentLoaded", () => {
    window.calc = new Calculator();
});
