class TokenBucket {
    constructor(capacity, refillRate){
        this.capacity= capacity;
        this.refillRate= refillRate;
        this.tokens= capacity;
        this.lastRefillTimeStamp= Date.now();
    }

    _refill() {
        const now= Date.now();
        const elapsedSeconds= (now - this.lastRefillTimeStamp)/1000;

        const tokensToAdd= elapsedSeconds * this.refillRate;

        this.tokens= Math.min(this.capacity, this.tokens+ tokensToAdd);
        this.lastRefillTimeStamp= now;
    }

    tryConsume(tokensRequested= 1) {
        this._refill();
        if( this.tokens >= tokensRequested) {
            this.tokens -= tokensRequested;
            return true;
        }
        return false;
    }

    getState() {
        this._refill();
        return {
            tokens: Math.floor(this.tokens),
            capacity: this.capacity,
        };
    }
}
module.exports= TokenBucket;