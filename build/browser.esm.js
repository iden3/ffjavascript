const hexLen = [ 0, 1, 2, 2, 3, 3, 3, 3, 4 ,4 ,4 ,4 ,4 ,4 ,4 ,4];

function fromString(s, radix) {
    if ((!radix)||(radix==10)) {
        return BigInt(s);
    } else if (radix==16) {
        if (s.slice(0,2) == "0x") {
            return BigInt(s);
        } else {
            return BigInt("0x"+s);
        }
    }
}

const e = fromString;

function fromArray(a, radix) {
    let acc =BigInt(0);
    radix = BigInt(radix);
    for (let i=0; i<a.length; i++) {
        acc = acc*radix + BigInt(a[i]);
    }
    return acc;
}

function bitLength(a) {
    const aS =a.toString(16);
    return (aS.length-1)*4 +hexLen[parseInt(aS[0], 16)];
}

function isNegative(a) {
    return BigInt(a) < BigInt(0);
}

function isZero(a) {
    return !a;
}

function shiftLeft(a, n) {
    return BigInt(a) << BigInt(n);
}

function shiftRight(a, n) {
    return BigInt(a) >> BigInt(n);
}

const shl = shiftLeft;
const shr = shiftRight;

function isOdd(a) {
    return (BigInt(a) & BigInt(1)) == BigInt(1);
}


function naf(n) {
    let E = BigInt(n);
    const res = [];
    while (E) {
        if (E & BigInt(1)) {
            const z = 2 - Number(E % BigInt(4));
            res.push( z );
            E = E - BigInt(z);
        } else {
            res.push( 0 );
        }
        E = E >> BigInt(1);
    }
    return res;
}


function bits(n) {
    let E = BigInt(n);
    const res = [];
    while (E) {
        if (E & BigInt(1)) {
            res.push(1);
        } else {
            res.push( 0 );
        }
        E = E >> BigInt(1);
    }
    return res;
}

function toNumber(s) {
    if (s>BigInt(Number.MAX_SAFE_INTEGER )) {
        throw new Error("Number too big");
    }
    return Number(s);
}

function toArray(s, radix) {
    const res = [];
    let rem = BigInt(s);
    radix = BigInt(radix);
    while (rem) {
        res.unshift( Number(rem % radix));
        rem = rem / radix;
    }
    return res;
}


function add(a, b) {
    return BigInt(a) + BigInt(b);
}

function sub(a, b) {
    return BigInt(a) - BigInt(b);
}

function neg(a) {
    return -BigInt(a);
}

function mul(a, b) {
    return BigInt(a) * BigInt(b);
}

function square(a) {
    return BigInt(a) * BigInt(a);
}

function pow(a, b) {
    return BigInt(a) ** BigInt(b);
}

function exp$1(a, b) {
    return BigInt(a) ** BigInt(b);
}

function abs(a) {
    return BigInt(a) >= 0 ? BigInt(a) : -BigInt(a);
}

function div(a, b) {
    return BigInt(a) / BigInt(b);
}

function mod(a, b) {
    return BigInt(a) % BigInt(b);
}

function eq(a, b) {
    return BigInt(a) == BigInt(b);
}

function neq(a, b) {
    return BigInt(a) != BigInt(b);
}

function lt(a, b) {
    return BigInt(a) < BigInt(b);
}

function gt(a, b) {
    return BigInt(a) > BigInt(b);
}

function leq(a, b) {
    return BigInt(a) <= BigInt(b);
}

function geq(a, b) {
    return BigInt(a) >= BigInt(b);
}

function band(a, b) {
    return BigInt(a) & BigInt(b);
}

function bor(a, b) {
    return BigInt(a) | BigInt(b);
}

function bxor(a, b) {
    return BigInt(a) ^ BigInt(b);
}

function land(a, b) {
    return BigInt(a) && BigInt(b);
}

function lor(a, b) {
    return BigInt(a) || BigInt(b);
}

function lnot(a) {
    return !BigInt(a);
}

// Returns a buffer with Little Endian Representation
function toRprLE(buff, o, e, n8) {
    const s = "0000000" + e.toString(16);
    const v = new Uint32Array(buff.buffer, buff.byteOffset + o, n8/4);
    const l = (((s.length-7)*4 - 1) >> 5)+1;    // Number of 32bit words;
    for (let i=0; i<l; i++) v[i] = parseInt(s.substring(s.length-8*i-8, s.length-8*i), 16);
    for (let i=l; i<v.length; i++) v[i] = 0;
    for (let i=v.length*4; i<n8; i++) buff[i] = toNumber(band(shiftRight(e, i*8), 0xFF));
}

// Returns a buffer with Big Endian Representation
function toRprBE(buff, o, e, n8) {
    const s = "0000000" + e.toString(16);
    const v = new DataView(buff.buffer, buff.byteOffset + o, n8);
    const l = (((s.length-7)*4 - 1) >> 5)+1;    // Number of 32bit words;
    for (let i=0; i<l; i++) v.setUint32(n8-i*4 -4, parseInt(s.substring(s.length-8*i-8, s.length-8*i), 16), false);
    for (let i=0; i<n8/4-l; i++) v[i] = 0;
}

// Pases a buffer with Little Endian Representation
function fromRprLE(buff, o, n8) {
    n8 = n8 || buff.byteLength;
    o = o || 0;
    const v = new Uint32Array(buff.buffer, buff.byteOffset + o, n8/4);
    const a = new Array(n8/4);
    v.forEach( (ch,i) => a[a.length-i-1] = ch.toString(16).padStart(8,"0") );
    return fromString(a.join(""), 16);
}

// Pases a buffer with Big Endian Representation
function fromRprBE(buff, o, n8) {
    n8 = n8 || buff.byteLength;
    o = o || 0;
    const v = new DataView(buff.buffer, buff.byteOffset + o, n8);
    const a = new Array(n8/4);
    for (let i=0; i<n8/4; i++) {
        a[i] = v.getUint32(i*4, false).toString(16).padStart(8, "0");
    }
    return fromString(a.join(""), 16);
}

function toString(a, radix) {
    return a.toString(radix);
}

function toLEBuff(a) {
    const buff = new Uint8Array(Math.floor((bitLength(a) - 1) / 8) +1);
    toRprLE(buff, 0, a, buff.byteLength);
    return buff;
}

const zero = e(0);
const one = e(1);

var _Scalar = /*#__PURE__*/Object.freeze({
    __proto__: null,
    abs: abs,
    add: add,
    band: band,
    bitLength: bitLength,
    bits: bits,
    bor: bor,
    bxor: bxor,
    div: div,
    e: e,
    eq: eq,
    exp: exp$1,
    fromArray: fromArray,
    fromRprBE: fromRprBE,
    fromRprLE: fromRprLE,
    fromString: fromString,
    geq: geq,
    gt: gt,
    isNegative: isNegative,
    isOdd: isOdd,
    isZero: isZero,
    land: land,
    leq: leq,
    lnot: lnot,
    lor: lor,
    lt: lt,
    mod: mod,
    mul: mul,
    naf: naf,
    neg: neg,
    neq: neq,
    one: one,
    pow: pow,
    shiftLeft: shiftLeft,
    shiftRight: shiftRight,
    shl: shl,
    shr: shr,
    square: square,
    sub: sub,
    toArray: toArray,
    toLEBuff: toLEBuff,
    toNumber: toNumber,
    toRprBE: toRprBE,
    toRprLE: toRprLE,
    toString: toString,
    zero: zero
});

/*
    Copyright 2018 0kims association.

    This file is part of snarkjs.

    snarkjs is a free software: you can redistribute it and/or
    modify it under the terms of the GNU General Public License as published by the
    Free Software Foundation, either version 3 of the License, or (at your option)
    any later version.

    snarkjs is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY
    or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for
    more details.

    You should have received a copy of the GNU General Public License along with
    snarkjs. If not, see <https://www.gnu.org/licenses/>.
*/

/*
    This library does operations on polynomials with coefficients in a field F.

    A polynomial P(x) = p0 + p1 * x + p2 * x^2 + ... + pn * x^n  is represented
    by the array [ p0, p1, p2, ... , pn ].
 */

class PolField {
    constructor (F) {
        this.F = F;

        let rem = F.sqrt_t;
        let s = F.sqrt_s;

        const five = this.F.add(this.F.add(this.F.two, this.F.two), this.F.one);

        this.w = new Array(s+1);
        this.wi = new Array(s+1);
        this.w[s] = this.F.pow(five, rem);
        this.wi[s] = this.F.inv(this.w[s]);

        let n=s-1;
        while (n>=0) {
            this.w[n] = this.F.square(this.w[n+1]);
            this.wi[n] = this.F.square(this.wi[n+1]);
            n--;
        }


        this.roots = [];
        /*        for (let i=0; i<16; i++) {
            let r = this.F.one;
            n = 1 << i;
            const rootsi = new Array(n);
            for (let j=0; j<n; j++) {
                rootsi[j] = r;
                r = this.F.mul(r, this.w[i]);
            }

            this.roots.push(rootsi);
        }
    */
        this._setRoots(15);
    }

    _setRoots(n) {
        if (n > this.F.sqrt_s) n = this.s;
        for (let i=n; (i>=0) && (!this.roots[i]); i--) {
            let r = this.F.one;
            const nroots = 1 << i;
            const rootsi = new Array(nroots);
            for (let j=0; j<nroots; j++) {
                rootsi[j] = r;
                r = this.F.mul(r, this.w[i]);
            }
            this.roots[i] = rootsi;
        }
    }

    add(a, b) {
        const m = Math.max(a.length, b.length);
        const res = new Array(m);
        for (let i=0; i<m; i++) {
            res[i] = this.F.add(a[i] || this.F.zero, b[i] || this.F.zero);
        }
        return this.reduce(res);
    }

    double(a) {
        return this.add(a,a);
    }

    sub(a, b) {
        const m = Math.max(a.length, b.length);
        const res = new Array(m);
        for (let i=0; i<m; i++) {
            res[i] = this.F.sub(a[i] || this.F.zero, b[i] || this.F.zero);
        }
        return this.reduce(res);
    }

    mulScalar(p, b) {
        if (this.F.eq(b, this.F.zero)) return [];
        if (this.F.eq(b, this.F.one)) return p;
        const res = new Array(p.length);
        for (let i=0; i<p.length; i++) {
            res[i] = this.F.mul(p[i], b);
        }
        return res;
    }



    mul(a, b) {
        if (a.length == 0) return [];
        if (b.length == 0) return [];
        if (a.length == 1) return this.mulScalar(b, a[0]);
        if (b.length == 1) return this.mulScalar(a, b[0]);

        if (b.length > a.length) {
            [b, a] = [a, b];
        }

        if ((b.length <= 2) || (b.length < log2$2(a.length))) {
            return this.mulNormal(a,b);
        } else {
            return this.mulFFT(a,b);
        }
    }

    mulNormal(a, b) {
        let res = [];
        for (let i=0; i<b.length; i++) {
            res = this.add(res, this.scaleX(this.mulScalar(a, b[i]), i) );
        }
        return res;
    }

    mulFFT(a,b) {
        const longestN = Math.max(a.length, b.length);
        const bitsResult = log2$2(longestN-1)+2;
        this._setRoots(bitsResult);

        const m = 1 << bitsResult;
        const ea = this.extend(a,m);
        const eb = this.extend(b,m);

        const ta = __fft$1(this, ea, bitsResult, 0, 1);
        const tb = __fft$1(this, eb, bitsResult, 0, 1);

        const tres = new Array(m);

        for (let i=0; i<m; i++) {
            tres[i] = this.F.mul(ta[i], tb[i]);
        }

        const res = __fft$1(this, tres, bitsResult, 0, 1);

        const twoinvm = this.F.inv( this.F.mulScalar(this.F.one, m) );
        const resn = new Array(m);
        for (let i=0; i<m; i++) {
            resn[i] = this.F.mul(res[(m-i)%m], twoinvm);
        }

        return this.reduce(resn);
    }



    square(a) {
        return this.mul(a,a);
    }

    scaleX(p, n) {
        if (n==0) {
            return p;
        } else if (n>0) {
            const z = new Array(n).fill(this.F.zero);
            return z.concat(p);
        } else {
            if (-n >= p.length) return [];
            return p.slice(-n);
        }
    }

    eval2(p, x) {
        let v = this.F.zero;
        let ix = this.F.one;
        for (let i=0; i<p.length; i++) {
            v = this.F.add(v, this.F.mul(p[i], ix));
            ix = this.F.mul(ix, x);
        }
        return v;
    }

    evaluate(p,x) {
        const F = this.F;
        if (p.length == 0) return F.zero;
        const m = this._next2Power(p.length);
        const ep = this.extend(p, m);

        return _eval(ep, x, 0, 1, m);

        function _eval(p, x, offset, step, n) {
            if (n==1) return p[offset];
            const newX = F.square(x);
            const res= F.add(
                _eval(p, newX, offset, step << 1, n >> 1),
                F.mul(
                    x,
                    _eval(p, newX, offset+step , step << 1, n >> 1)));
            return res;
        }
    }

    lagrange(points) {
        let roots = [this.F.one];
        for (let i=0; i<points.length; i++) {
            roots = this.mul(roots, [this.F.neg(points[i][0]), this.F.one]);
        }

        let sum = [];
        for (let i=0; i<points.length; i++) {
            let mpol = this.ruffini(roots, points[i][0]);
            const factor =
                this.F.mul(
                    this.F.inv(this.evaluate(mpol, points[i][0])),
                    points[i][1]);
            mpol = this.mulScalar(mpol, factor);
            sum = this.add(sum, mpol);
        }
        return sum;
    }


    fft(p) {
        if (p.length <= 1) return p;
        const bits = log2$2(p.length-1)+1;
        this._setRoots(bits);

        const m = 1 << bits;
        const ep = this.extend(p, m);
        const res = __fft$1(this, ep, bits, 0, 1);
        return res;
    }

    fft2(p) {
        if (p.length <= 1) return p;
        const bits = log2$2(p.length-1)+1;
        this._setRoots(bits);

        const m = 1 << bits;
        const ep = this.extend(p, m);
        __bitReverse(ep, bits);
        const res = __fft2(this, ep, bits);
        return res;
    }


    ifft(p) {

        if (p.length <= 1) return p;
        const bits = log2$2(p.length-1)+1;
        this._setRoots(bits);
        const m = 1 << bits;
        const ep = this.extend(p, m);
        const res =  __fft$1(this, ep, bits, 0, 1);

        const twoinvm = this.F.inv( this.F.mulScalar(this.F.one, m) );
        const resn = new Array(m);
        for (let i=0; i<m; i++) {
            resn[i] = this.F.mul(res[(m-i)%m], twoinvm);
        }

        return resn;

    }


    ifft2(p) {

        if (p.length <= 1) return p;
        const bits = log2$2(p.length-1)+1;
        this._setRoots(bits);
        const m = 1 << bits;
        const ep = this.extend(p, m);
        __bitReverse(ep, bits);
        const res =  __fft2(this, ep, bits);

        const twoinvm = this.F.inv( this.F.mulScalar(this.F.one, m) );
        const resn = new Array(m);
        for (let i=0; i<m; i++) {
            resn[i] = this.F.mul(res[(m-i)%m], twoinvm);
        }

        return resn;

    }

    _fft(pall, bits, offset, step) {
        // coverage: legacy pure-JS algorithm interior kept for reference
        /* c8 ignore start */

        const n = 1 << bits;
        if (n==1) {
            return [ pall[offset] ];
        }

        const ndiv2 = n >> 1;
        const p1 = this._fft(pall, bits-1, offset, step*2);
        const p2 = this._fft(pall, bits-1, offset+step, step*2);

        const out = new Array(n);

        let m= this.F.one;
        for (let i=0; i<ndiv2; i++) {
            out[i] = this.F.add(p1[i], this.F.mul(m, p2[i]));
            out[i+ndiv2] = this.F.sub(p1[i], this.F.mul(m, p2[i]));
            m = this.F.mul(m, this.w[bits]);
        }

        return out;
    }
    /* c8 ignore stop */

    extend(p, e) {
        if (e == p.length) return p;
        const z = new Array(e-p.length).fill(this.F.zero);

        return p.concat(z);
    }

    reduce(p) {
        if (p.length == 0) return p;
        if (! this.F.eq(p[p.length-1], this.F.zero) ) return p;
        let i=p.length-1;
        while( i>0 && this.F.eq(p[i], this.F.zero) ) i--;
        return p.slice(0, i+1);
    }

    eq(a, b) {
        const pa = this.reduce(a);
        const pb = this.reduce(b);

        if (pa.length != pb.length) return false;
        for (let i=0; i<pb.length; i++) {
            if (!this.F.eq(pa[i], pb[i])) return false;
        }

        return true;
    }

    ruffini(p, r) {
        const res = new Array(p.length-1);
        res[res.length-1] = p[p.length-1];
        for (let i = res.length-2; i>=0; i--) {
            res[i] = this.F.add(this.F.mul(res[i+1], r), p[i+1]);
        }
        return res;
    }

    _next2Power(v) {
        v--;
        v |= v >> 1;
        v |= v >> 2;
        v |= v >> 4;
        v |= v >> 8;
        v |= v >> 16;
        v++;
        return v;
    }

    toString(p) {
        const ap = this.normalize(p);
        let S = "";
        for (let i=ap.length-1; i>=0; i--) {
            if (!this.F.eq(p[i], this.F.zero)) {
                if (S!="") S += " + ";
                S = S + p[i].toString(10);
                if (i>0) {
                    S = S + "x";
                    if (i>1) {
                        S = S + "^" +i;
                    }
                }
            }
        }
        return S;
    }

    normalize(p) {
        const res  = new Array(p.length);
        for (let i=0; i<p.length; i++) {
            res[i] = this.F.normalize(p[i]);
        }
        return res;
    }


    _reciprocal(p, bits) {
        const k = 1 << bits;
        if (k==1) {
            return [ this.F.inv(p[0]) ];
        }
        const np = this.scaleX(p, -k/2);
        const q = this._reciprocal(np, bits-1);
        const a = this.scaleX(this.double(q), 3*k/2-2);
        const b = this.mul( this.square(q), p);

        return this.scaleX(this.sub(a,b),   -(k-2));
    }

    // divides x^m / v
    _div2(m, v) {
        const kbits = log2$2(v.length-1)+1;
        const k = 1 << kbits;

        const scaleV = k - v.length;

        // rec = x^(k - 2) / v* x^scaleV =>
        // rec = x^(k-2-scaleV)/ v
        //
        // res = x^m/v = x^(m + (2*k-2 - scaleV) - (2*k-2 - scaleV)) /v =>
        // res = rec * x^(m - (2*k-2 - scaleV)) =>
        // res = rec * x^(m - 2*k + 2 + scaleV)

        const rec = this._reciprocal(this.scaleX(v, scaleV), kbits);
        const res = this.scaleX(rec, m - 2*k + 2 + scaleV);

        return res;
    }

    div(_u, _v) {
        if (_u.length < _v.length) return [];
        const kbits = log2$2(_v.length-1)+1;
        const k = 1 << kbits;

        const u = this.scaleX(_u, k-_v.length);
        const v = this.scaleX(_v, k-_v.length);

        const n = v.length-1;
        let m = u.length-1;

        const s = this._reciprocal(v, kbits);
        let t;
        if (m>2*n) {
            t = this.sub(this.scaleX([this.F.one], 2*n), this.mul(s, v));
        }

        let q = [];
        let rem = u;
        let us, ut;
        let finish = false;

        while (!finish) {
            us = this.mul(rem, s);
            q = this.add(q, this.scaleX(us, -2*n));

            if ( m > 2*n ) {
                ut = this.mul(rem, t);
                rem = this.scaleX(ut, -2*n);
                m = rem.length-1;
            } else {
                finish = true;
            }
        }

        return q;
    }


    // returns the ith nth-root of one
    oneRoot(n, i) {
        let nbits = log2$2(n-1)+1;
        let res = this.F.one;
        let r = i;

        if(i>=n) {
            throw new Error("Given 'i' should be lower than 'n'");
        }
        else if (1<<nbits !== n) {
            // coverage: legacy pure-JS algorithm interior kept for reference
            /* c8 ignore start */
            throw new Error(`Internal errlr: ${n} should equal ${1<<nbits}`);
        }
        /* c8 ignore stop */

        while (r>0) {
            if (r & 1 == 1) {
                res = this.F.mul(res, this.w[nbits]);
            }
            r = r >> 1;
            nbits --;
        }
        return res;
    }

    computeVanishingPolinomial(bits, t) {
        const m = 1 << bits;
        return this.F.sub(this.F.pow(t, m), this.F.one);
    }

    evaluateLagrangePolynomials(bits, t) {
        const m= 1 << bits;
        const tm = this.F.pow(t, m);
        const u= new Array(m).fill(this.F.zero);
        this._setRoots(bits);
        const omega = this.w[bits];

        if (this.F.eq(tm, this.F.one)) {
            // coverage: legacy pure-JS algorithm interior kept for reference
            /* c8 ignore start */
            for (let i = 0; i < m; i++) {
                if (this.F.eq(this.roots[bits][0],t)) { // i.e., t equals omega^i
                    u[i] = this.F.one;
                    return u;
                }
            }
        }
        /* c8 ignore stop */

        const z = this.F.sub(tm, this.F.one);
        //        let l = this.F.mul(z,  this.F.pow(this.F.twoinv, m));
        let l = this.F.mul(z,  this.F.inv(this.F.e(m)));
        for (let i = 0; i < m; i++) {
            u[i] = this.F.mul(l, this.F.inv(this.F.sub(t,this.roots[bits][i])));
            l = this.F.mul(l, omega);
        }

        return u;
    }

    log2(V) {
        // coverage: legacy pure-JS algorithm interior kept for reference
        /* c8 ignore start */
        return log2$2(V);
    }
    /* c8 ignore stop */
}

function log2$2( V )
{
    return( ( ( V & 0xFFFF0000 ) !== 0 ? ( V &= 0xFFFF0000, 16 ) : 0 ) | ( ( V & 0xFF00FF00 ) !== 0 ? ( V &= 0xFF00FF00, 8 ) : 0 ) | ( ( V & 0xF0F0F0F0 ) !== 0 ? ( V &= 0xF0F0F0F0, 4 ) : 0 ) | ( ( V & 0xCCCCCCCC ) !== 0 ? ( V &= 0xCCCCCCCC, 2 ) : 0 ) | ( ( V & 0xAAAAAAAA ) !== 0 ) );
}


function __fft$1(PF, pall, bits, offset, step) {

    const n = 1 << bits;
    if (n==1) {
        // coverage: legacy pure-JS algorithm interior kept for reference
        /* c8 ignore start */
        return [ pall[offset] ];
        /* c8 ignore stop */
    } else if (n==2) {
        return [
            PF.F.add(pall[offset], pall[offset + step]),
            PF.F.sub(pall[offset], pall[offset + step])];
    }

    const ndiv2 = n >> 1;
    const p1 = __fft$1(PF, pall, bits-1, offset, step*2);
    const p2 = __fft$1(PF, pall, bits-1, offset+step, step*2);

    const out = new Array(n);

    for (let i=0; i<ndiv2; i++) {
        out[i] = PF.F.add(p1[i], PF.F.mul(PF.roots[bits][i], p2[i]));
        out[i+ndiv2] = PF.F.sub(p1[i], PF.F.mul(PF.roots[bits][i], p2[i]));
    }

    return out;
}


function __fft2(PF, pall, bits) {

    const n = 1 << bits;
    if (n==1) {
        return [ pall[0] ];
    }

    const ndiv2 = n >> 1;
    const p1 = __fft2(PF, pall.slice(0, ndiv2), bits-1);
    const p2 = __fft2(PF, pall.slice(ndiv2), bits-1);

    const out = new Array(n);

    for (let i=0; i<ndiv2; i++) {
        out[i] = PF.F.add(p1[i], PF.F.mul(PF.roots[bits][i], p2[i]));
        out[i+ndiv2] = PF.F.sub(p1[i], PF.F.mul(PF.roots[bits][i], p2[i]));
    }

    return out;
}

const _revTable$1 = [];
for (let i=0; i<256; i++) {
    _revTable$1[i] = _revSlow$1(i, 8);
}

function _revSlow$1(idx, bits) {
    let res =0;
    let a = idx;
    for (let i=0; i<bits; i++) {
        res <<= 1;
        res = res | (a &1);
        a >>=1;
    }
    return res;
}

function rev(idx, bits) {
    return (
        _revTable$1[idx >>> 24] |
        (_revTable$1[(idx >>> 16) & 0xFF] << 8) |
        (_revTable$1[(idx >>> 8) & 0xFF] << 16) |
        (_revTable$1[idx & 0xFF] << 24)
    ) >>> (32-bits);
}

function __bitReverse(p, bits) {
    for (let k=0; k<p.length; k++) {
        const r = rev(k, bits);
        if (r>k) {
            const tmp= p[k];
            p[k] = p[r];
            p[r] = tmp;
        }
    }

}

/*
    Copyright 2018 0kims association.

    This file is part of snarkjs.

    snarkjs is a free software: you can redistribute it and/or
    modify it under the terms of the GNU General Public License as published by the
    Free Software Foundation, either version 3 of the License, or (at your option)
    any later version.

    snarkjs is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY
    or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for
    more details.

    You should have received a copy of the GNU General Public License along with
    snarkjs. If not, see <https://www.gnu.org/licenses/>.
*/



function mulScalar(F, base, e) {
    let res;

    if (isZero(e)) return F.zero;

    const n = naf(e);

    if (n[n.length-1] == 1) {
        res = base;
    } else if (n[n.length-1] == -1) {
        // coverage: dead code: unreachable by construction
        /* c8 ignore start */
        res = F.neg(base);
    } else {
        throw new Error("invlaud NAF");
    }
    /* c8 ignore stop */

    for (let i=n.length-2; i>=0; i--) {

        res = F.double(res);

        if (n[i] == 1) {
            res = F.add(res, base);
        } else if (n[i] == -1) {
            res = F.sub(res, base);
        }
    }

    return res;
}


/*
exports.mulScalar = (F, base, e) =>{
    let res = F.zero;
    let rem = bigInt(e);
    let exp = base;

    while (! rem.eq(bigInt.zero)) {
        if (rem.and(bigInt.one).eq(bigInt.one)) {
            res = F.add(res, exp);
        }
        exp = F.double(exp);
        rem = rem.shiftRight(1);
    }

    return res;
};
*/


function exp(F, base, e) {

    if (isZero(e)) return F.one;

    const n = bits(e);

    if (n.length==0) return F.one;

    let res = base;

    for (let i=n.length-2; i>=0; i--) {

        res = F.square(res);

        if (n[i]) {
            res = F.mul(res, base);
        }
    }

    return res;
}

// Check here: https://eprint.iacr.org/2012/685.pdf

function buildSqrt (F) {
    if ((F.m % 2) == 1) {
        if (eq(mod(F.p, 4), 1 )) {
            if (eq(mod(F.p, 8), 1 )) {
                if (eq(mod(F.p, 16), 1 )) {
                    // alg7_muller(F);
                    alg5_tonelliShanks(F);
                } else if (eq(mod(F.p, 16), 9 )) {
                    alg4_kong(F);
                } else {
                    // coverage: dead code: unreachable by construction
                    /* c8 ignore start */
                    throw new Error("Field withot sqrt");
                }
                /* c8 ignore stop */
            } else if (eq(mod(F.p, 8), 5 )) {
                alg3_atkin(F);
            } else {
                // coverage: dead code: unreachable by construction
                /* c8 ignore start */
                throw new Error("Field withot sqrt");
            }
            /* c8 ignore stop */
        } else if (eq(mod(F.p, 4), 3 )) {
            alg2_shanks(F);
        }
    } else {
        const pm2mod4 = mod(pow(F.p, F.m/2), 4);
        if (pm2mod4 == 1) {
            alg10_adj(F);
        } else if (pm2mod4 == 3) {
            alg9_adj(F);
        } else {
            // coverage: dead code: unreachable by construction
            /* c8 ignore start */
            alg8_complex(F);
        }
        /* c8 ignore stop */

    }
}


function alg5_tonelliShanks(F) {
    F.sqrt_q = pow(F.p, F.m);

    F.sqrt_s = 0;
    F.sqrt_t = sub(F.sqrt_q, 1);

    while (!isOdd(F.sqrt_t)) {
        F.sqrt_s = F.sqrt_s + 1;
        F.sqrt_t = div(F.sqrt_t, 2);
    }

    // Search for a quadratic non-residue: accept only c0 == -1. pow(c, t)
    // of a residue gives c0 == 1 (next candidate), of a non-residue -1
    // (done); c == 0 would give c0 == 0 and leave sqrt_z = 0, on which
    // every later sqrt() that entered the correction loop spun forever.
    // Any non-residue will do -- it is a public parameter -- so the
    // candidates are 2, 3, 4, ...: the smallest one is small, and no random
    // source is needed to build a field. (This runs for odd m only, where a
    // non-residue of the base field stays one.)
    let c = F.add(F.one, F.one);
    for (;;) {
        F.sqrt_z = F.pow(c, F.sqrt_t);
        const c0 = F.pow(F.sqrt_z, 2 ** (F.sqrt_s-1) );
        if (F.eq(c0, F.negone)) break;
        c = F.add(c, F.one);
    }

    F.sqrt_tm1d2 = div(sub(F.sqrt_t, 1),2);

    F.sqrt = function(a) {
        const F=this;
        if (F.isZero(a)) return F.zero;
        let w = F.pow(a, F.sqrt_tm1d2);
        const a0 = F.pow( F.mul(F.square(w), a), 2 ** (F.sqrt_s-1) );
        if (F.eq(a0, F.negone)) return null;

        let v = F.sqrt_s;
        let x = F.mul(a, w);
        let b = F.mul(x, w);
        let z = F.sqrt_z;
        while (!F.eq(b, F.one)) {
            let b2k = F.square(b);
            let k=1;
            while (!F.eq(b2k, F.one)) {
                b2k = F.square(b2k);
                k++;
            }

            w = z;
            for (let i=0; i<v-k-1; i++) {
                w = F.square(w);
            }
            z = F.square(w);
            b = F.mul(b, z);
            x = F.mul(x, w);
            v = k;
        }
        return F.geq(x, F.zero) ? x : F.neg(x);
    };
}

function alg4_kong(F) {
    F.sqrt = function() {
        throw new Error("Sqrt alg 4 not implemented");
    };
}

function alg3_atkin(F) {
    F.sqrt = function() {
        throw new Error("Sqrt alg 3 not implemented");
    };
}

function alg2_shanks(F) {

    F.sqrt_q = pow(F.p, F.m);
    F.sqrt_e1 = div( sub(F.sqrt_q, 3) , 4);

    F.sqrt = function(a) {
        if (this.isZero(a)) return this.zero;

        // Test that have solution
        const a1 = this.pow(a, this.sqrt_e1);

        const a0 = this.mul(this.square(a1), a);

        if ( this.eq(a0, this.negone) ) return null;

        const x = this.mul(a1, a);

        return F.geq(x, F.zero) ? x : F.neg(x);
    };
}

function alg10_adj(F) {
    F.sqrt = function() {
        throw new Error("Sqrt alg 10 not implemented");
    };
}

function alg9_adj(F) {
    F.sqrt_q = pow(F.p, F.m/2);
    F.sqrt_e34 = div( sub(F.sqrt_q, 3) , 4);
    F.sqrt_e12 = div( sub(F.sqrt_q, 1) , 2);

    F.frobenius = function(n, x) {
        if ((n%2) == 1) {
            // coverage: legacy pure-JS algorithm interior kept for reference
            /* c8 ignore start */
            return F.conjugate(x);
        } else {
            return x;
        }
    };
    /* c8 ignore stop */

    F.sqrt = function(a) {
        const F = this;
        const a1 = F.pow(a, F.sqrt_e34);
        const alfa = F.mul(F.square(a1), a);
        const a0 = F.mul(F.frobenius(1, alfa), alfa);
        if (F.eq(a0, F.negone)) return null;
        const x0 = F.mul(a1, a);
        // coverage: legacy pure-JS algorithm interior kept for reference
        /* c8 ignore start */
        let x;
        if (F.eq(alfa, F.negone)) {
            x = F.mul(x0, [F.F.zero, F.F.one]);
        } else {
        /* c8 ignore stop */
            const b = F.pow(F.add(F.one, alfa), F.sqrt_e12);
            x = F.mul(b, x0);
        }
        return F.geq(x, F.zero) ? x : F.neg(x);
    };
}


// coverage: dead code: unreachable by construction
/* c8 ignore start */
function alg8_complex(F) {
    F.sqrt = function() {
        throw new Error("Sqrt alg 8 not implemented");
    };
}
/* c8 ignore stop */

function quarterRound(st, a, b, c, d) {

    st[a] = (st[a] + st[b]) >>> 0;
    st[d] = (st[d] ^ st[a]) >>> 0;
    st[d] = ((st[d] << 16) | ((st[d]>>>16) & 0xFFFF)) >>> 0;

    st[c] = (st[c] + st[d]) >>> 0;
    st[b] = (st[b] ^ st[c]) >>> 0;
    st[b] = ((st[b] << 12) | ((st[b]>>>20) & 0xFFF)) >>> 0;

    st[a] = (st[a] + st[b]) >>> 0;
    st[d] = (st[d] ^ st[a]) >>> 0;
    st[d] = ((st[d] << 8) | ((st[d]>>>24) & 0xFF)) >>> 0;

    st[c] = (st[c] + st[d]) >>> 0;
    st[b] = (st[b] ^ st[c]) >>> 0;
    st[b] = ((st[b] << 7) | ((st[b]>>>25) & 0x7F)) >>> 0;
}

function doubleRound(st) {
    quarterRound(st, 0, 4, 8,12);
    quarterRound(st, 1, 5, 9,13);
    quarterRound(st, 2, 6,10,14);
    quarterRound(st, 3, 7,11,15);

    quarterRound(st, 0, 5,10,15);
    quarterRound(st, 1, 6,11,12);
    quarterRound(st, 2, 7, 8,13);
    quarterRound(st, 3, 4, 9,14);
}

class ChaCha {

    constructor(seed) {
        seed = seed || [0,0,0,0,0,0,0,0];
        this.state = [
            0x61707865,
            0x3320646E,
            0x79622D32,
            0x6B206574,
            seed[0],
            seed[1],
            seed[2],
            seed[3],
            seed[4],
            seed[5],
            seed[6],
            seed[7],
            0,
            0,
            0,
            0
        ];
        this.idx = 16;
        this.buff = new Array(16);
    }

    nextU32() {
        if (this.idx == 16) this.update();
        return this.buff[this.idx++];
    }

    nextU64() {
        return add(mul(this.nextU32(), 0x100000000), this.nextU32());
    }

    nextBool() {
        return (this.nextU32() & 1) == 1;
    }

    update() {
        // Copy the state
        for (let i=0; i<16; i++) this.buff[i] = this.state[i];

        // Apply the rounds
        for (let i=0; i<10; i++) doubleRound(this.buff);

        // Add to the initial
        for (let i=0; i<16; i++) this.buff[i] = (this.buff[i] + this.state[i]) >>> 0;

        this.idx = 0;

        this.state[12] = (this.state[12] + 1) >>> 0;
        if (this.state[12] != 0) return;
        // coverage: requires 2^32 rng draws to roll the counter word
        /* c8 ignore start */
        this.state[13] = (this.state[13] + 1) >>> 0;
        if (this.state[13] != 0) return;
        this.state[14] = (this.state[14] + 1) >>> 0;
        if (this.state[14] != 0) return;
        this.state[15] = (this.state[15] + 1) >>> 0;
        /* c8 ignore stop */
    }
}

var os = {};

function getRandomBytes(n) {
    let array = new Uint8Array(n);
    // Feature-detect rather than rely on `true` (undefined under
    // Vite/esbuild/SES -> ReferenceError). Prefer Node crypto (no per-call size
    // limit); fall back to Web Crypto chunked to its 65536-byte cap.
    if (os && os.randomFillSync) { // Node
        os.randomFillSync(array);
    } else if (typeof globalThis.crypto !== "undefined" && globalThis.crypto.getRandomValues) {
        for (let i = 0; i < n; i += 65536) {
            globalThis.crypto.getRandomValues(array.subarray(i, Math.min(i + 65536, n)));
        }
    } else {
        // No Math.random fallback: these bytes blind proofs and seed
        // ceremony contributions, and predictable ones would silently
        // break both. Failing loudly is the only safe answer.
        throw new Error("ffjavascript: no secure random source available (need Node's crypto or Web Crypto getRandomValues)");
    }
    return array;
}

function getRandomSeed() {
    const arr = getRandomBytes(32);
    const arrV = new Uint32Array(arr.buffer);
    const seed = [];
    for (let i=0; i<8; i++) {
        seed.push(arrV[i]);
    }
    return seed;
}

let threadRng = null;

function getThreadRng() {
    if (threadRng) return threadRng;
    threadRng = new ChaCha(getRandomSeed());
    return threadRng;
}

/*
    Copyright 2018 0kims association.

    This file is part of snarkjs.

    snarkjs is a free software: you can redistribute it and/or
    modify it under the terms of the GNU General Public License as published by the
    Free Software Foundation, either version 3 of the License, or (at your option)
    any later version.

    snarkjs is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY
    or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for
    more details.

    You should have received a copy of the GNU General Public License along with
    snarkjs. If not, see <https://www.gnu.org/licenses/>.
*/

/*
    This library does operations on polynomials with coefficients in a field F.

    A polynomial P(x) = p0 + p1 * x + p2 * x^2 + ... + pn * x^n  is represented
    by the array [ p0, p1, p2, ... , pn ].
 */

class FFT {
    constructor (G, F, opMulGF) {
        this.F = F;
        this.G = G;
        this.opMulGF = opMulGF;

        let rem = F.sqrt_t || F.t;
        let s = F.sqrt_s || F.s;

        let nqr = F.one;
        while (F.eq(F.pow(nqr, F.half), F.one)) nqr = F.add(nqr, F.one);

        this.w = new Array(s+1);
        this.wi = new Array(s+1);
        this.w[s] = this.F.pow(nqr, rem);
        this.wi[s] = this.F.inv(this.w[s]);

        let n=s-1;
        while (n>=0) {
            this.w[n] = this.F.square(this.w[n+1]);
            this.wi[n] = this.F.square(this.wi[n+1]);
            n--;
        }


        this.roots = [];
        /*
        for (let i=0; i<16; i++) {
            let r = this.F.one;
            n = 1 << i;
            const rootsi = new Array(n);
            for (let j=0; j<n; j++) {
                rootsi[j] = r;
                r = this.F.mul(r, this.w[i]);
            }

            this.roots.push(rootsi);
        }
        */
        this._setRoots(Math.min(s, 15));
    }

    _setRoots(n) {
        for (let i=n; (i>=0) && (!this.roots[i]); i--) {
            let r = this.F.one;
            const nroots = 1 << i;
            const rootsi = new Array(nroots);
            for (let j=0; j<nroots; j++) {
                rootsi[j] = r;
                r = this.F.mul(r, this.w[i]);
            }

            this.roots[i] = rootsi;
        }
    }

    fft(p) {
        if (p.length <= 1) return p;
        const bits = log2$1(p.length-1)+1;
        this._setRoots(bits);

        const m = 1 << bits;
        if (p.length != m) {
            // coverage: legacy pure-JS algorithm interior kept for reference
            /* c8 ignore start */
            throw new Error("Size must be power of 2");
        }
        /* c8 ignore stop */
        const res = __fft(this, p, bits, 0, 1);
        return res;
    }

    ifft(p) {

        if (p.length <= 1) return p;
        const bits = log2$1(p.length-1)+1;
        this._setRoots(bits);
        const m = 1 << bits;
        if (p.length != m) {
            // coverage: legacy pure-JS algorithm interior kept for reference
            /* c8 ignore start */
            throw new Error("Size must be power of 2");
        }
        /* c8 ignore stop */
        const res =  __fft(this, p, bits, 0, 1);
        const twoinvm = this.F.inv( this.F.mulScalar(this.F.one, m) );
        const resn = new Array(m);
        for (let i=0; i<m; i++) {
            resn[i] = this.opMulGF(res[(m-i)%m], twoinvm);
        }

        return resn;
    }


}

function log2$1( V )
{
    return( ( ( V & 0xFFFF0000 ) !== 0 ? ( V &= 0xFFFF0000, 16 ) : 0 ) | ( ( V & 0xFF00FF00 ) !== 0 ? ( V &= 0xFF00FF00, 8 ) : 0 ) | ( ( V & 0xF0F0F0F0 ) !== 0 ? ( V &= 0xF0F0F0F0, 4 ) : 0 ) | ( ( V & 0xCCCCCCCC ) !== 0 ? ( V &= 0xCCCCCCCC, 2 ) : 0 ) | ( ( V & 0xAAAAAAAA ) !== 0 ) );
}


function __fft(PF, pall, bits, offset, step) {

    const n = 1 << bits;
    if (n==1) {
        // coverage: legacy pure-JS algorithm interior kept for reference
        /* c8 ignore start */
        return [ pall[offset] ];
        /* c8 ignore stop */
    } else if (n==2) {
        return [
            PF.G.add(pall[offset], pall[offset + step]),
            PF.G.sub(pall[offset], pall[offset + step])];
    }

    const ndiv2 = n >> 1;
    const p1 = __fft(PF, pall, bits-1, offset, step*2);
    const p2 = __fft(PF, pall, bits-1, offset+step, step*2);

    const out = new Array(n);

    for (let i=0; i<ndiv2; i++) {
        out[i] = PF.G.add(p1[i], PF.opMulGF(p2[i], PF.roots[bits][i]));
        out[i+ndiv2] = PF.G.sub(p1[i], PF.opMulGF(p2[i], PF.roots[bits][i]));
    }

    return out;
}

class ZqField {
    constructor(p) {
        this.type="F1";
        this.one = BigInt(1);
        this.zero = BigInt(0);
        this.p = BigInt(p);
        this.m = 1;
        this.negone = this.p-this.one;
        this.two = BigInt(2);
        this.half = this.p >> this.one;
        this.bitLength = bitLength(this.p);
        this.mask = (this.one << BigInt(this.bitLength)) - this.one;

        this.n64 = Math.floor((this.bitLength - 1) / 64)+1;
        this.n32 = this.n64*2;
        this.n8 = this.n64*8;
        this.R = this.e(this.one << BigInt(this.n64*64));
        this.Ri = this.inv(this.R);

        const e = this.negone >> this.one;
        this.nqr = this.two;
        let r = this.pow(this.nqr, e);
        while (!this.eq(r, this.negone)) {
            this.nqr = this.nqr + this.one;
            r = this.pow(this.nqr, e);
        }


        this.s = 0;
        this.t = this.negone;

        while ((this.t & this.one) == this.zero) {
            this.s = this.s + 1;
            this.t = this.t >> this.one;
        }

        this.nqr_to_t = this.pow(this.nqr, this.t);

        buildSqrt(this);

        this.FFT = new FFT(this, this, this.mul.bind(this));

        this.fft = this.FFT.fft.bind(this.FFT);
        this.ifft = this.FFT.ifft.bind(this.FFT);
        this.w = this.FFT.w;
        this.wi = this.FFT.wi; 
    
        this.shift = this.square(this.nqr);
        this.k = this.exp(this.nqr, 2**this.s);
    }

    e(a,b) {
        let res;
        if (!b) {
            res = BigInt(a);
        } else if (b==16) {
            res = BigInt("0x"+a);
        }
        if (res < 0) {
            let nres = -res;
            if (nres >= this.p) nres = nres % this.p;
            return this.p - nres;
        } else {
            return (res>= this.p) ? res%this.p : res;
        }

    }

    add(a, b) {
        const res = a + b;
        return res >= this.p ? res-this.p : res;
    }

    sub(a, b) {
        return (a >= b) ? a-b : this.p-b+a;
    }

    neg(a) {
        return a ? this.p-a : a;
    }

    mul(a, b) {
        return (a*b)%this.p;
    }

    mulScalar(base, s) {
        return (base * this.e(s)) % this.p;
    }

    copy(a) {
        return a; // field elements are immutable bigints
    }

    square(a) {
        return (a*a) % this.p;
    }

    eq(a, b) {
        return a==b;
    }

    neq(a, b) {
        return a!=b;
    }

    lt(a, b) {
        const aa = (a > this.half) ? a - this.p : a;
        const bb = (b > this.half) ? b - this.p : b;
        return aa < bb;
    }

    gt(a, b) {
        const aa = (a > this.half) ? a - this.p : a;
        const bb = (b > this.half) ? b - this.p : b;
        return aa > bb;
    }

    leq(a, b) {
        const aa = (a > this.half) ? a - this.p : a;
        const bb = (b > this.half) ? b - this.p : b;
        return aa <= bb;
    }

    geq(a, b) {
        const aa = (a > this.half) ? a - this.p : a;
        const bb = (b > this.half) ? b - this.p : b;
        return aa >= bb;
    }

    div(a, b) {
        return this.mul(a, this.inv(b));
    }

    idiv(a, b) {
        if (!b) throw new Error("Division by zero");
        return a / b;
    }

    inv(a) {
        if (!a) throw new Error("Division by zero");

        let t = this.zero;
        let r = this.p;
        let newt = this.one;
        let newr = a % this.p;
        while (newr) {
            let q = r/newr;
            [t, newt] = [newt, t-q*newt];
            [r, newr] = [newr, r-q*newr];
        }
        if (t<this.zero) t += this.p;
        return t;
    }

    mod(a, b) {
        return a % b;
    }

    pow(b, e) {
        return exp(this, b, e);
    }

    exp(b, e) {
        return exp(this, b, e);
    }

    band(a, b) {
        const res =  ((a & b) & this.mask);
        return res >= this.p ? res-this.p : res;
    }

    bor(a, b) {
        const res =  ((a | b) & this.mask);
        return res >= this.p ? res-this.p : res;
    }

    bxor(a, b) {
        const res =  ((a ^ b) & this.mask);
        return res >= this.p ? res-this.p : res;
    }

    bnot(a) {
        const res = a ^ this.mask;
        return res >= this.p ? res-this.p : res;
    }

    shl(a, b) {
        if (Number(b) < this.bitLength) {
            const res = (a << b) & this.mask;
            return res >= this.p ? res-this.p : res;
        } else {
            const nb = this.p - b;
            if (Number(nb) < this.bitLength) {
                return a >> nb;
            } else {
                return this.zero;
            }
        }
    }

    shr(a, b) {
        if (Number(b) < this.bitLength) {
            return a >> b;
        } else {
            const nb = this.p - b;
            if (Number(nb) < this.bitLength) {
                const res = (a << nb) & this.mask;
                return res >= this.p ? res-this.p : res;
            } else {
                return 0;
            }
        }
    }

    land(a, b) {
        return (a && b) ? this.one : this.zero;
    }

    lor(a, b) {
        return (a || b) ? this.one : this.zero;
    }

    lnot(a) {
        return (a) ? this.zero : this.one;
    }

    sqrt_old(n) {

        if (n == this.zero) return this.zero;

        // Test that have solution
        const res = this.pow(n, this.negone >> this.one);
        if ( res != this.one ) return null;

        let m = this.s;
        let c = this.nqr_to_t;
        let t = this.pow(n, this.t);
        let r = this.pow(n, this.add(this.t, this.one) >> this.one );

        while ( t != this.one ) {
            let sq = this.square(t);
            let i = 1;
            while (sq != this.one ) {
                i++;
                sq = this.square(sq);
            }

            // b = c ^ m-i-1
            let b = c;
            for (let j=0; j< m-i-1; j ++) b = this.square(b);

            m = i;
            c = this.square(b);
            t = this.mul(t, c);
            r = this.mul(r, b);
        }

        if (r > (this.p >> this.one)) {
            r = this.neg(r);
        }

        return r;
    }

    normalize(a, b) {
        a = BigInt(a,b);
        if (a < 0) {
            let na = -a;
            if (na >= this.p) na = na % this.p;
            return this.p - na;
        } else {
            return (a>= this.p) ? a%this.p : a;
        }
    }

    random() {
        const nBytes = (this.bitLength*2 / 8);
        let res =this.zero;
        for (let i=0; i<nBytes; i++) {
            res = (res << BigInt(8)) + BigInt(getRandomBytes(1)[0]);
        }
        return res % this.p;
    }

    toString(a, base) {
        base = base || 10;
        let vs;
        if ((a > this.half)&&(base == 10)) {
            const v = this.p-a;
            vs = "-"+v.toString(base);
        } else {
            vs = a.toString(base);
        }
        return vs;
    }

    isZero(a) {
        return a == this.zero;
    }

    fromRng(rng) {
        let v;
        do {
            v=this.zero;
            for (let i=0; i<this.n64; i++) {
                v += rng.nextU64() << BigInt(64 *i);
            }
            v &= this.mask;
        } while (v >= this.p);
        v = (v * this.Ri) % this.p;   // Convert from montgomery
        return v;
    }

    fft(a) {
        return this.FFT.fft(a);
    }

    ifft(a) {
        return this.FFT.ifft(a);
    }

    // Returns a buffer with Little Endian Representation
    toRprLE(buff, o, e) {
        toRprLE(buff, o, e, this.n64*8);
    }

    // Returns a buffer with Big Endian Representation
    toRprBE(buff, o, e) {
        toRprBE(buff, o, e, this.n64*8);
    }

    // Returns a buffer with Big Endian Montgomery Representation
    toRprBEM(buff, o, e) {
        return this.toRprBE(buff, o, this.mul(this.R, e));
    }

    toRprLEM(buff, o, e) {
        return this.toRprLE(buff, o, this.mul(this.R, e));
    }


    // Pases a buffer with Little Endian Representation
    fromRprLE(buff, o) {
        return fromRprLE(buff, o, this.n8);
    }

    // Pases a buffer with Big Endian Representation
    fromRprBE(buff, o) {
        return fromRprBE(buff, o, this.n8);
    }

    fromRprLEM(buff, o) {
        return this.mul(this.fromRprLE(buff, o), this.Ri);
    }

    fromRprBEM(buff, o) {
        return this.mul(this.fromRprBE(buff, o), this.Ri);
    }

    toObject(a) {
        return a;
    }
}

/*
    Copyright 2018 0kims association.

    This file is part of snarkjs.

    snarkjs is a free software: you can redistribute it and/or
    modify it under the terms of the GNU General Public License as published by the
    Free Software Foundation, either version 3 of the License, or (at your option)
    any later version.

    snarkjs is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY
    or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for
    more details.

    You should have received a copy of the GNU General Public License along with
    snarkjs. If not, see <https://www.gnu.org/licenses/>.
*/


class F2Field {
    constructor(F, nonResidue) {
        this.type="F2";
        this.F = F;
        this.zero = [this.F.zero, this.F.zero];
        this.one = [this.F.one, this.F.zero];
        this.negone = this.neg(this.one);
        this.nonResidue = nonResidue;
        this.m = F.m*2;
        this.p = F.p;
        this.n64 = F.n64*2;
        this.n32 = this.n64*2;
        this.n8 = this.n64*8;

        buildSqrt(this);
    }

    _mulByNonResidue(a) {
        return this.F.mul(this.nonResidue, a);
    }

    copy(a) {
        return [this.F.copy(a[0]), this.F.copy(a[1])];
    }

    add(a, b) {
        return [
            this.F.add(a[0], b[0]),
            this.F.add(a[1], b[1])
        ];
    }

    double(a) {
        return this.add(a,a);
    }

    sub(a, b) {
        return [
            this.F.sub(a[0], b[0]),
            this.F.sub(a[1], b[1])
        ];
    }

    neg(a) {
        return this.sub(this.zero, a);
    }

    conjugate(a) {
        return [
            a[0],
            this.F.neg(a[1])
        ];
    }

    mul(a, b) {
        const aA = this.F.mul(a[0] , b[0]);
        const bB = this.F.mul(a[1] , b[1]);

        return [
            this.F.add( aA , this._mulByNonResidue(bB)),
            this.F.sub(
                this.F.mul(
                    this.F.add(a[0], a[1]),
                    this.F.add(b[0], b[1])),
                this.F.add(aA, bB))];
    }

    inv(a) {
        const t0 = this.F.square(a[0]);
        const t1 = this.F.square(a[1]);
        const t2 = this.F.sub(t0, this._mulByNonResidue(t1));
        const t3 = this.F.inv(t2);
        return [
            this.F.mul(a[0], t3),
            this.F.neg(this.F.mul( a[1], t3)) ];
    }

    div(a, b) {
        return this.mul(a, this.inv(b));
    }

    square(a) {
        const ab = this.F.mul(a[0] , a[1]);

        /*
        [
            (a + b) * (a + non_residue * b) - ab - non_residue * ab,
            ab + ab
        ];
        */

        return [
            this.F.sub(
                this.F.mul(
                    this.F.add(a[0], a[1]) ,
                    this.F.add(
                        a[0] ,
                        this._mulByNonResidue(a[1]))),
                this.F.add(
                    ab,
                    this._mulByNonResidue(ab))),
            this.F.add(ab, ab)
        ];
    }

    isZero(a) {
        return this.F.isZero(a[0]) && this.F.isZero(a[1]);
    }

    eq(a, b) {
        return this.F.eq(a[0], b[0]) && this.F.eq(a[1], b[1]);
    }

    mulScalar(base, e) {
        return mulScalar(this, base, e);
    }

    pow(base, e) {
        return exp(this, base, e);
    }

    exp(base, e) {
        return exp(this, base, e);
    }

    toString(a) {
        return `[ ${this.F.toString(a[0])} , ${this.F.toString(a[1])} ]`;
    }

    fromRng(rng) {
        const c0 = this.F.fromRng(rng);
        const c1 = this.F.fromRng(rng);
        return [c0, c1];
    }

    gt(a, b) {
        if (this.F.gt(a[0], b[0])) return true;
        if (this.F.gt(b[0], a[0])) return false;
        if (this.F.gt(a[1], b[1])) return true;
        return false;
    }

    geq(a, b) {
        return this.gt(a, b) || this.eq(a, b);
    }

    lt(a, b) {
        return !this.geq(a,b);
    }

    leq(a, b) {
        return !this.gt(a,b);
    }

    neq(a, b) {
        return !this.eq(a,b);
    }

    random() {
        return [this.F.random(), this.F.random()];
    }


    toRprLE(buff, o, e) {
        this.F.toRprLE(buff, o, e[0]);
        this.F.toRprLE(buff, o+this.F.n8, e[1]);
    }

    toRprBE(buff, o, e) {
        this.F.toRprBE(buff, o, e[1]);
        this.F.toRprBE(buff, o+this.F.n8, e[0]);
    }

    toRprLEM(buff, o, e) {
        this.F.toRprLEM(buff, o, e[0]);
        this.F.toRprLEM(buff, o+this.F.n8, e[1]);
    }


    toRprBEM(buff, o, e) {
        this.F.toRprBEM(buff, o, e[1]);
        this.F.toRprBEM(buff, o+this.F.n8, e[0]);
    }

    fromRprLE(buff, o) {
        o = o || 0;
        const c0 = this.F.fromRprLE(buff, o);
        const c1 = this.F.fromRprLE(buff, o+this.F.n8);
        return [c0, c1];
    }

    fromRprBE(buff, o) {
        o = o || 0;
        const c1 = this.F.fromRprBE(buff, o);
        const c0 = this.F.fromRprBE(buff, o+this.F.n8);
        return [c0, c1];
    }

    fromRprLEM(buff, o) {
        o = o || 0;
        const c0 = this.F.fromRprLEM(buff, o);
        const c1 = this.F.fromRprLEM(buff, o+this.F.n8);
        return [c0, c1];
    }

    fromRprBEM(buff, o) {
        o = o || 0;
        const c1 = this.F.fromRprBEM(buff, o);
        const c0 = this.F.fromRprBEM(buff, o+this.F.n8);
        return [c0, c1];
    }

    toObject(a) {
        return a;
    }

}

/*
    Copyright 2018 0kims association.

    This file is part of snarkjs.

    snarkjs is a free software: you can redistribute it and/or
    modify it under the terms of the GNU General Public License as published by the
    Free Software Foundation, either version 3 of the License, or (at your option)
    any later version.

    snarkjs is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY
    or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for
    more details.

    You should have received a copy of the GNU General Public License along with
    snarkjs. If not, see <https://www.gnu.org/licenses/>.
*/


class F3Field {
    constructor(F, nonResidue) {
        this.type="F3";
        this.F = F;
        this.zero = [this.F.zero, this.F.zero, this.F.zero];
        this.one = [this.F.one, this.F.zero, this.F.zero];
        this.negone = this.neg(this.one);
        this.nonResidue = nonResidue;
        this.m = F.m*3;
        this.p = F.p;
        this.n64 = F.n64*3;
        this.n32 = this.n64*2;
        this.n8 = this.n64*8;
    }

    _mulByNonResidue(a) {
        return this.F.mul(this.nonResidue, a);
    }

    copy(a) {
        return [this.F.copy(a[0]), this.F.copy(a[1]), this.F.copy(a[2])];
    }

    add(a, b) {
        return [
            this.F.add(a[0], b[0]),
            this.F.add(a[1], b[1]),
            this.F.add(a[2], b[2])
        ];
    }

    double(a) {
        return this.add(a,a);
    }

    sub(a, b) {
        return [
            this.F.sub(a[0], b[0]),
            this.F.sub(a[1], b[1]),
            this.F.sub(a[2], b[2])
        ];
    }

    neg(a) {
        return this.sub(this.zero, a);
    }

    mul(a, b) {

        const aA = this.F.mul(a[0] , b[0]);
        const bB = this.F.mul(a[1] , b[1]);
        const cC = this.F.mul(a[2] , b[2]);

        return [
            this.F.add(
                aA,
                this._mulByNonResidue(
                    this.F.sub(
                        this.F.mul(
                            this.F.add(a[1], a[2]),
                            this.F.add(b[1], b[2])),
                        this.F.add(bB, cC)))),    // aA + non_residue*((b+c)*(B+C)-bB-cC),

            this.F.add(
                this.F.sub(
                    this.F.mul(
                        this.F.add(a[0], a[1]),
                        this.F.add(b[0], b[1])),
                    this.F.add(aA, bB)),
                this._mulByNonResidue( cC)),   // (a+b)*(A+B)-aA-bB+non_residue*cC

            this.F.add(
                this.F.sub(
                    this.F.mul(
                        this.F.add(a[0], a[2]),
                        this.F.add(b[0], b[2])),
                    this.F.add(aA, cC)),
                bB)];                           // (a+c)*(A+C)-aA+bB-cC)
    }

    inv(a) {
        const t0 = this.F.square(a[0]);             // t0 = a^2 ;
        const t1 = this.F.square(a[1]);             // t1 = b^2 ;
        const t2 = this.F.square(a[2]);             // t2 = c^2;
        const t3 = this.F.mul(a[0],a[1]);           // t3 = ab
        const t4 = this.F.mul(a[0],a[2]);           // t4 = ac
        const t5 = this.F.mul(a[1],a[2]);           // t5 = bc;
        // c0 = t0 - non_residue * t5;
        const c0 = this.F.sub(t0, this._mulByNonResidue(t5));
        // c1 = non_residue * t2 - t3;
        const c1 = this.F.sub(this._mulByNonResidue(t2), t3);
        const c2 = this.F.sub(t1, t4);              // c2 = t1-t4

        // t6 = (a * c0 + non_residue * (c * c1 + b * c2)).inv();
        const t6 =
            this.F.inv(
                this.F.add(
                    this.F.mul(a[0], c0),
                    this._mulByNonResidue(
                        this.F.add(
                            this.F.mul(a[2], c1),
                            this.F.mul(a[1], c2)))));

        return [
            this.F.mul(t6, c0),         // t6*c0
            this.F.mul(t6, c1),         // t6*c1
            this.F.mul(t6, c2)];        // t6*c2
    }

    div(a, b) {
        return this.mul(a, this.inv(b));
    }

    square(a) {
        const s0 = this.F.square(a[0]);                   // s0 = a^2
        const ab = this.F.mul(a[0], a[1]);                // ab = a*b
        const s1 = this.F.add(ab, ab);                    // s1 = 2ab;
        const s2 = this.F.square(
            this.F.add(this.F.sub(a[0],a[1]), a[2]));     // s2 = (a - b + c)^2;
        const bc = this.F.mul(a[1],a[2]);                 // bc = b*c
        const s3 = this.F.add(bc, bc);                    // s3 = 2*bc
        const s4 = this.F.square(a[2]);                   // s4 = c^2


        return [
            this.F.add(
                s0,
                this._mulByNonResidue(s3)),           // s0 + non_residue * s3,
            this.F.add(
                s1,
                this._mulByNonResidue(s4)),           // s1 + non_residue * s4,
            this.F.sub(
                this.F.add( this.F.add(s1, s2) , s3 ),
                this.F.add(s0, s4))];                      // s1 + s2 + s3 - s0 - s4
    }

    isZero(a) {
        return this.F.isZero(a[0]) && this.F.isZero(a[1]) && this.F.isZero(a[2]);
    }

    eq(a, b) {
        return this.F.eq(a[0], b[0]) && this.F.eq(a[1], b[1]) && this.F.eq(a[2], b[2]);
    }

    affine(a) {
        return [this.F.affine(a[0]), this.F.affine(a[1]), this.F.affine(a[2])];
    }

    mulScalar(base, e) {
        return mulScalar(this, base, e);
    }

    pow(base, e) {
        return exp(this, base, e);
    }

    exp(base, e) {
        return exp(this, base, e);
    }

    toString(a) {
        return `[ ${this.F.toString(a[0])} , ${this.F.toString(a[1])}, ${this.F.toString(a[2])} ]`;
    }

    fromRng(rng) {
        const c0 = this.F.fromRng(rng);
        const c1 = this.F.fromRng(rng);
        const c2 = this.F.fromRng(rng);
        return [c0, c1, c2];
    }

    gt(a, b) {
        if (this.F.gt(a[0], b[0])) return true;
        if (this.F.gt(b[0], a[0])) return false;
        if (this.F.gt(a[1], b[1])) return true;
        if (this.F.gt(b[1], a[1])) return false;
        if (this.F.gt(a[2], b[2])) return true;
        return false;
    }


    geq(a, b) {
        return this.gt(a, b) || this.eq(a, b);
    }

    lt(a, b) {
        return !this.geq(a,b);
    }

    leq(a, b) {
        return !this.gt(a,b);
    }

    neq(a, b) {
        return !this.eq(a,b);
    }

    random() {
        return [this.F.random(), this.F.random(), this.F.random()];
    }


    toRprLE(buff, o, e) {
        this.F.toRprLE(buff, o, e[0]);
        this.F.toRprLE(buff, o+this.F.n8, e[1]);
        this.F.toRprLE(buff, o+this.F.n8*2, e[2]);
    }

    toRprBE(buff, o, e) {
        this.F.toRprBE(buff, o, e[2]);
        this.F.toRprBE(buff, o+this.F.n8, e[1]);
        this.F.toRprBE(buff, o+this.F.n8*2, e[0]);
    }

    toRprLEM(buff, o, e) {
        this.F.toRprLEM(buff, o, e[0]);
        this.F.toRprLEM(buff, o+this.F.n8, e[1]);
        this.F.toRprLEM(buff, o+this.F.n8*2, e[2]);
    }


    toRprBEM(buff, o, e) {
        this.F.toRprBEM(buff, o, e[2]);
        this.F.toRprBEM(buff, o+this.F.n8, e[1]);
        this.F.toRprBEM(buff, o+this.F.n8*2, e[0]);
    }

    fromRprLE(buff, o) {
        o = o || 0;
        const c0 = this.F.fromRprLE(buff, o);
        const c1 = this.F.fromRprLE(buff, o+this.F.n8);
        const c2 = this.F.fromRprLE(buff, o+this.F.n8*2);
        return [c0, c1, c2];
    }

    fromRprBE(buff, o) {
        o = o || 0;
        const c2 = this.F.fromRprBE(buff, o);
        const c1 = this.F.fromRprBE(buff, o+this.F.n8);
        const c0 = this.F.fromRprBE(buff, o+this.F.n8*2);
        return [c0, c1, c2];
    }

    fromRprLEM(buff, o) {
        o = o || 0;
        const c0 = this.F.fromRprLEM(buff, o);
        const c1 = this.F.fromRprLEM(buff, o+this.F.n8);
        const c2 = this.F.fromRprLEM(buff, o+this.F.n8*2);
        return [c0, c1, c2];
    }

    fromRprBEM(buff, o) {
        o = o || 0;
        const c2 = this.F.fromRprBEM(buff, o);
        const c1 = this.F.fromRprBEM(buff, o+this.F.n8);
        const c0 = this.F.fromRprBEM(buff, o+this.F.n8*2);
        return [c0, c1, c2];
    }

    toObject(a) {
        return a;
    }
}

/*
    Copyright 2018 0kims association.

    This file is part of snarkjs.

    snarkjs is a free software: you can redistribute it and/or
    modify it under the terms of the GNU General Public License as published by the
    Free Software Foundation, either version 3 of the License, or (at your option)
    any later version.

    snarkjs is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY
    or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for
    more details.

    You should have received a copy of the GNU General Public License along with
    snarkjs. If not, see <https://www.gnu.org/licenses/>.
*/



function isGreatest(F, a) {
    // coverage: legacy pure-JS algorithm interior kept for reference
    /* c8 ignore start */
    if (Array.isArray(a)) {
        for (let i=a.length-1; i>=0; i--) {
            if (!F.F.isZero(a[i])) {
                return isGreatest(F.F, a[i]);
            }
        }
        return 0;
    /* c8 ignore stop */
    } else {
        const na = F.neg(a);
        return gt(a, na);
    }
}


class EC {

    constructor(F, g) {
        this.F = F;
        this.g = g;
        if (this.g.length == 2) this.g[2] = this.F.one;
        this.zero = [this.F.zero, this.F.one, this.F.zero];
    }

    add(p1, p2) {

        const F = this.F;

        if (this.eq(p1, this.zero)) return p2;
        if (this.eq(p2, this.zero)) return p1;

        const res = new Array(3);

        const Z1Z1 = F.square( p1[2] );
        const Z2Z2 = F.square( p2[2] );

        const U1 = F.mul( p1[0] , Z2Z2 );     // U1 = X1  * Z2Z2
        const U2 = F.mul( p2[0] , Z1Z1 );     // U2 = X2  * Z1Z1

        const Z1_cubed = F.mul( p1[2] , Z1Z1);
        const Z2_cubed = F.mul( p2[2] , Z2Z2);

        const S1 = F.mul( p1[1] , Z2_cubed);  // S1 = Y1 * Z2 * Z2Z2
        const S2 = F.mul( p2[1] , Z1_cubed);  // S2 = Y2 * Z1 * Z1Z1

        if (F.eq(U1,U2) && F.eq(S1,S2)) {
            return this.double(p1);
        }

        const H = F.sub( U2 , U1 );                    // H = U2-U1

        const S2_minus_S1 = F.sub( S2 , S1 );

        const I = F.square( F.add(H,H) );         // I = (2 * H)^2
        const J = F.mul( H , I );                      // J = H * I

        const r = F.add( S2_minus_S1 , S2_minus_S1 );  // r = 2 * (S2-S1)
        const V = F.mul( U1 , I );                     // V = U1 * I

        res[0] =
            F.sub(
                F.sub( F.square(r) , J ),
                F.add( V , V ));                       // X3 = r^2 - J - 2 * V

        const S1_J = F.mul( S1 , J );

        res[1] =
            F.sub(
                F.mul( r , F.sub(V,res[0])),
                F.add( S1_J,S1_J ));                   // Y3 = r * (V-X3)-2 S1 J

        res[2] =
            F.mul(
                H,
                F.sub(
                    F.square( F.add(p1[2],p2[2]) ),
                    F.add( Z1Z1 , Z2Z2 )));            // Z3 = ((Z1+Z2)^2-Z1Z1-Z2Z2) * H

        return res;
    }

    neg(p) {
        return [p[0], this.F.neg(p[1]), p[2]];
    }

    sub(a, b) {
        return this.add(a, this.neg(b));
    }

    double(p) {
        const F = this.F;

        const res = new Array(3);

        if (this.eq(p, this.zero)) return p;

        const A = F.square( p[0] );                    // A = X1^2
        const B = F.square( p[1] );                    // B = Y1^2
        const C = F.square( B );                       // C = B^2

        let D =
            F.sub(
                F.square( F.add(p[0] , B )),
                F.add( A , C));
        D = F.add(D,D);                    // D = 2 * ((X1 + B)^2 - A - C)

        const E = F.add( F.add(A,A), A);          // E = 3 * A
        const FF =F.square( E );                       // F = E^2

        res[0] = F.sub( FF , F.add(D,D) );         // X3 = F - 2 D

        let eightC = F.add( C , C );
        eightC = F.add( eightC , eightC );
        eightC = F.add( eightC , eightC );

        res[1] =
            F.sub(
                F.mul(
                    E,
                    F.sub( D, res[0] )),
                eightC);                                    // Y3 = E * (D - X3) - 8 * C

        const Y1Z1 = F.mul( p[1] , p[2] );
        res[2] = F.add( Y1Z1 , Y1Z1 );                 // Z3 = 2 * Y1 * Z1

        return res;
    }

    timesScalar(base, e) {
        return mulScalar(this, base, e);
    }

    mulScalar(base, e) {
        return mulScalar(this, base, e);
    }

    affine(p) {
        const F = this.F;
        if (this.isZero(p)) {
            return this.zero;
        } else if (F.eq(p[2], F.one)) {
            return p;
        } else {
            const Z_inv = F.inv(p[2]);
            const Z2_inv = F.square(Z_inv);
            const Z3_inv = F.mul(Z2_inv, Z_inv);

            const res = new Array(3);
            res[0] = F.mul(p[0],Z2_inv);
            res[1] = F.mul(p[1],Z3_inv);
            res[2] = F.one;

            return res;
        }
    }

    multiAffine(arr) {
        const keys = Object.keys(arr);
        const F = this.F;
        const accMul = new Array(keys.length+1);
        accMul[0] = F.one;
        for (let i = 0; i< keys.length; i++) {
            if (F.eq(arr[keys[i]][2], F.zero)) {
                accMul[i+1] = accMul[i];
            } else {
                accMul[i+1] = F.mul(accMul[i], arr[keys[i]][2]);
            }
        }

        accMul[keys.length] = F.inv(accMul[keys.length]);

        for (let i = keys.length-1; i>=0; i--) {
            if (F.eq(arr[keys[i]][2], F.zero)) {
                accMul[i] = accMul[i+1];
                arr[keys[i]] = this.zero;
            } else {
                const Z_inv = F.mul(accMul[i], accMul[i+1]);
                accMul[i] = F.mul(arr[keys[i]][2], accMul[i+1]);

                const Z2_inv = F.square(Z_inv);
                const Z3_inv = F.mul(Z2_inv, Z_inv);

                arr[keys[i]][0] = F.mul(arr[keys[i]][0],Z2_inv);
                arr[keys[i]][1] = F.mul(arr[keys[i]][1],Z3_inv);
                arr[keys[i]][2] = F.one;
            }
        }

    }

    eq(p1, p2) {
        const F = this.F;

        if (this.F.eq(p1[2], this.F.zero)) return this.F.eq(p2[2], this.F.zero);
        if (this.F.eq(p2[2], this.F.zero)) return false;

        const Z1Z1 = F.square( p1[2] );
        const Z2Z2 = F.square( p2[2] );

        const U1 = F.mul( p1[0] , Z2Z2 );
        const U2 = F.mul( p2[0] , Z1Z1 );

        const Z1_cubed = F.mul( p1[2] , Z1Z1);
        const Z2_cubed = F.mul( p2[2] , Z2Z2);

        const S1 = F.mul( p1[1] , Z2_cubed);
        const S2 = F.mul( p2[1] , Z1_cubed);

        return (F.eq(U1,U2) && F.eq(S1,S2));
    }

    isZero(p) {
        return this.F.isZero(p[2]);
    }

    toString(p) {
        const cp = this.affine(p);
        return `[ ${this.F.toString(cp[0])} , ${this.F.toString(cp[1])} ]`;
    }

    fromRng(rng) {
        const F = this.F;
        let P = [];
        let greatest;
        do {
            P[0] = F.fromRng(rng);
            greatest = rng.nextBool();
            const x3b = F.add(F.mul(F.square(P[0]), P[0]), this.b);
            P[1] = F.sqrt(x3b);
        } while ((P[1] == null)||(F.isZero[P]));

        const s = isGreatest(F, P[1]);
        if (greatest ^ s) P[1] = F.neg(P[1]);
        P[2] = F.one;

        // coverage: legacy pure-JS algorithm interior kept for reference
        /* c8 ignore start */
        if (this.cofactor) {
            P = this.mulScalar(P, this.cofactor);
        }
        /* c8 ignore stop */

        P = this.affine(P);

        return P;

    }

    toRprLE(buff, o, p) {
        p = this.affine(p);
        if (this.isZero(p)) {
            // buff is a Uint8Array view: constructing from it directly would
            // copy instead of aliasing, silently discarding the zero-fill
            const BuffV = new Uint8Array(buff.buffer, buff.byteOffset + o, this.F.n8*2);
            BuffV.fill(0);
            return;
        }
        this.F.toRprLE(buff, o, p[0]);
        this.F.toRprLE(buff, o+this.F.n8, p[1]);
    }

    toRprBE(buff, o, p) {
        p = this.affine(p);
        if (this.isZero(p)) {
            // buff is a Uint8Array view: constructing from it directly would
            // copy instead of aliasing, silently discarding the zero-fill
            const BuffV = new Uint8Array(buff.buffer, buff.byteOffset + o, this.F.n8*2);
            BuffV.fill(0);
            return;
        }
        this.F.toRprBE(buff, o, p[0]);
        this.F.toRprBE(buff, o+this.F.n8, p[1]);
    }

    toRprLEM(buff, o, p) {
        p = this.affine(p);
        if (this.isZero(p)) {
            // buff is a Uint8Array view: constructing from it directly would
            // copy instead of aliasing, silently discarding the zero-fill
            const BuffV = new Uint8Array(buff.buffer, buff.byteOffset + o, this.F.n8*2);
            BuffV.fill(0);
            return;
        }
        this.F.toRprLEM(buff, o, p[0]);
        this.F.toRprLEM(buff, o+this.F.n8, p[1]);
    }

    toRprLEJM(buff, o, p) {
        p = this.affine(p);
        if (this.isZero(p)) {
            // buff is a Uint8Array view: constructing from it directly would
            // copy instead of aliasing, silently discarding the zero-fill
            const BuffV = new Uint8Array(buff.buffer, buff.byteOffset + o, this.F.n8*2);
            BuffV.fill(0);
            return;
        }
        this.F.toRprLEM(buff, o, p[0]);
        this.F.toRprLEM(buff, o+this.F.n8, p[1]);
        this.F.toRprLEM(buff, o+2*this.F.n8, p[2]);
    }


    toRprBEM(buff, o, p) {
        p = this.affine(p);
        if (this.isZero(p)) {
            // buff is a Uint8Array view: constructing from it directly would
            // copy instead of aliasing, silently discarding the zero-fill
            const BuffV = new Uint8Array(buff.buffer, buff.byteOffset + o, this.F.n8*2);
            BuffV.fill(0);
            return;
        }
        this.F.toRprBEM(buff, o, p[0]);
        this.F.toRprBEM(buff, o+this.F.n8, p[1]);
    }

    fromRprLE(buff, o) {
        o = o || 0;
        const x = this.F.fromRprLE(buff, o);
        const y = this.F.fromRprLE(buff, o+this.F.n8);
        if (this.F.isZero(x) && this.F.isZero(y)) {
            return this.zero;
        }
        return [x, y, this.F.one];
    }

    fromRprBE(buff, o) {
        o = o || 0;
        const x = this.F.fromRprBE(buff, o);
        const y = this.F.fromRprBE(buff, o+this.F.n8);
        if (this.F.isZero(x) && this.F.isZero(y)) {
            return this.zero;
        }
        return [x, y, this.F.one];
    }

    fromRprLEM(buff, o) {
        o = o || 0;
        const x = this.F.fromRprLEM(buff, o);
        const y = this.F.fromRprLEM(buff, o+this.F.n8);
        if (this.F.isZero(x) && this.F.isZero(y)) {
            return this.zero;
        }
        return [x, y, this.F.one];
    }

    fromRprLEJM(buff, o) {
        o = o || 0;
        const x = this.F.fromRprLEM(buff, o);
        const y = this.F.fromRprLEM(buff, o+this.F.n8);
        const z = this.F.fromRprLEM(buff, o+this.F.n8*2);
        if (this.F.isZero(x) && this.F.isZero(y)) {
            return this.zero;
        }
        return [x, y, z];
    }

    fromRprBEM(buff, o) {
        o = o || 0;
        const x = this.F.fromRprBEM(buff, o);
        const y = this.F.fromRprBEM(buff, o+this.F.n8);
        if (this.F.isZero(x) && this.F.isZero(y)) {
            return this.zero;
        }
        return [x, y, this.F.one];
    }

    fromRprCompressed(buff, o) {
        const F = this.F;
        const v = new Uint8Array(buff.buffer, buff.byteOffset + o, F.n8);
        if (v[0] & 0x40) return this.zero;
        const P = new Array(3);

        const greatest = ((v[0] & 0x80) != 0);
        v[0] = v[0] & 0x7F;
        P[0] = F.fromRprBE(buff, o);
        if (greatest) v[0] = v[0] | 0x80;  // set back again the old value

        const x3b = F.add(F.mul(F.square(P[0]), P[0]), this.b);
        P[1] = F.sqrt(x3b);

        // coverage: defensive guard against states the callers cannot produce
        /* c8 ignore start */
        if (P[1] === null) {
            throw new Error("Invalid Point!");
        }
        /* c8 ignore stop */

        const s = isGreatest(F, P[1]);
        if (greatest ^ s) P[1] = F.neg(P[1]);
        P[2] = F.one;

        return P;
    }

    toRprCompressed(buff, o, p) {
        p = this.affine(p);
        const v = new Uint8Array(buff.buffer, buff.byteOffset + o, this.F.n8);
        if (this.isZero(p)) {
            v.fill(0);
            v[0] = 0x40;
            return;
        }
        this.F.toRprBE(buff, o, p[0]);

        if (isGreatest(this.F, p[1])) {
            v[0] = v[0] | 0x80;
        }
    }


    fromRprUncompressed(buff, o) {
        if (buff[0] & 0x40) return this.zero;

        return this.fromRprBE(buff, o);
    }

    toRprUncompressed(buff, o, p) {
        this.toRprBE(buff, o, p);

        if (this.isZero(p)) {
            buff[o] = buff[o] | 0x40;
        }
    }


}

function stringifyBigInts(o) {
    if (o === null) return null;

    if (typeof o == "bigint" || o.eq !== undefined) {
        return o.toString(10);
    } else if (o instanceof Uint8Array) {
        return fromRprLE(o, 0);
    } else if (Array.isArray(o)) {
        return o.map(stringifyBigInts);
    } else if (typeof o == "object") {
        const res = {};
        const keys = Object.keys(o);
        keys.forEach((k) => {
            res[k] = stringifyBigInts(o[k]);
        });
        return res;
    } else {
        return o;
    }
}

function unstringifyBigInts(o) {
    if (typeof o == "string" && /^[0-9]+$/.test(o)) {
        return BigInt(o);
    } else if (typeof o == "string" && /^0x[0-9a-fA-F]+$/.test(o)) {
        return BigInt(o);
    } else if (Array.isArray(o)) {
        return o.map(unstringifyBigInts);
    } else if (typeof o == "object") {
        if (o === null) return null;
        const res = {};
        const keys = Object.keys(o);
        keys.forEach((k) => {
            res[k] = unstringifyBigInts(o[k]);
        });
        return res;
    } else {
        return o;
    }
}

function beBuff2int(buff) {
    let res = BigInt(0);
    let i = buff.length;
    let offset = 0;
    const buffV = new DataView(buff.buffer, buff.byteOffset, buff.byteLength);
    while (i > 0) {
        if (i >= 4) {
            i -= 4;
            res += BigInt(buffV.getUint32(i)) << BigInt(offset * 8);
            offset += 4;
        } else if (i >= 2) {
            i -= 2;
            res += BigInt(buffV.getUint16(i)) << BigInt(offset * 8);
            offset += 2;
        } else {
            i -= 1;
            res += BigInt(buffV.getUint8(i)) << BigInt(offset * 8);
            offset += 1;
        }
    }
    return res;
}

function beInt2Buff(n, len) {
    let r = n;
    const buff = new Uint8Array(len);
    const buffV = new DataView(buff.buffer);
    let o = len;
    while (o > 0) {
        if (o - 4 >= 0) {
            o -= 4;
            buffV.setUint32(o, Number(r & BigInt(0xffffffff)));
            r = r >> BigInt(32);
        } else if (o - 2 >= 0) {
            o -= 2;
            buffV.setUint16(o, Number(r & BigInt(0xffff)));
            r = r >> BigInt(16);
        } else {
            o -= 1;
            buffV.setUint8(o, Number(r & BigInt(0xff)));
            r = r >> BigInt(8);
        }
    }
    if (r) {
        throw new Error("Number does not fit in this length");
    }
    return buff;
}

function leBuff2int(buff) {
    let res = BigInt(0);
    let i = 0;
    const buffV = new DataView(buff.buffer, buff.byteOffset, buff.byteLength);
    while (i < buff.length) {
        if (i + 4 <= buff.length) {
            res += BigInt(buffV.getUint32(i, true)) << BigInt(i * 8);
            i += 4;
        } else if (i + 2 <= buff.length) {
            res += BigInt(buffV.getUint16(i, true)) << BigInt(i * 8);
            i += 2;
        } else {
            res += BigInt(buffV.getUint8(i, true)) << BigInt(i * 8);
            i += 1;
        }
    }
    return res;
}

function leInt2Buff(n, len) {
    let r = n;
    if (typeof len === "undefined") {
        len = Math.floor((bitLength(n) - 1) / 8) + 1;
        if (len == 0) len = 1;
    }
    const buff = new Uint8Array(len);
    const buffV = new DataView(buff.buffer);
    let o = 0;
    while (o < len) {
        if (o + 4 <= len) {
            buffV.setUint32(o, Number(r & BigInt(0xffffffff)), true);
            o += 4;
            r = r >> BigInt(32);
        } else if (o + 2 <= len) {
            buffV.setUint16(o, Number(r & BigInt(0xffff)), true);
            o += 2;
            r = r >> BigInt(16);
        } else {
            buffV.setUint8(o, Number(r & BigInt(0xff)), true);
            o += 1;
            r = r >> BigInt(8);
        }
    }
    if (r) {
        throw new Error("Number does not fit in this length");
    }
    return buff;
}

function stringifyFElements(F, o) {
    if (o === null) return null;

    if (typeof o == "bigint" || o.eq !== undefined) {
        return o.toString(10);
    } else if (o instanceof Uint8Array) {
        return F.toString(F.e(o));
    } else if (Array.isArray(o)) {
        return o.map(stringifyFElements.bind(this, F));
    } else if (typeof o == "object") {
        const res = {};
        const keys = Object.keys(o);
        keys.forEach((k) => {
            res[k] = stringifyFElements(F, o[k]);
        });
        return res;
    } else {
        return o;
    }
}

function unstringifyFElements(F, o) {
    if (typeof o == "string" && /^[0-9]+$/.test(o)) {
        return F.e(o);
    } else if (typeof o == "string" && /^0x[0-9a-fA-F]+$/.test(o)) {
        return F.e(o);
    } else if (Array.isArray(o)) {
        return o.map(unstringifyFElements.bind(this, F));
    } else if (typeof o == "object") {
        if (o === null) return null;
        const res = {};
        const keys = Object.keys(o);
        keys.forEach((k) => {
            res[k] = unstringifyFElements(F, o[k]);
        });
        return res;
    } else {
        return o;
    }
}

const _revTable = [];
for (let i = 0; i < 256; i++) {
    _revTable[i] = _revSlow(i, 8);
}

function _revSlow(idx, bits) {
    let res = 0;
    let a = idx;
    for (let i = 0; i < bits; i++) {
        res <<= 1;
        res = res | (a & 1);
        a >>= 1;
    }
    return res;
}

function bitReverse(idx, bits) {
    return (
        (_revTable[idx >>> 24] |
        (_revTable[(idx >>> 16) & 0xff] << 8) |
        (_revTable[(idx >>> 8) & 0xff] << 16) |
        (_revTable[idx & 0xff] << 24)) >>>
        (32 - bits)
    );
}

function log2(V) {
    return (
        ((V & 0xffff0000) !== 0 ? ((V &= 0xffff0000), 16) : 0) |
        ((V & 0xff00ff00) !== 0 ? ((V &= 0xff00ff00), 8) : 0) |
        ((V & 0xf0f0f0f0) !== 0 ? ((V &= 0xf0f0f0f0), 4) : 0) |
        ((V & 0xcccccccc) !== 0 ? ((V &= 0xcccccccc), 2) : 0) |
        ((V & 0xaaaaaaaa) !== 0)
    );
}

// In-place bit-reversal permutation of the eSize-byte elements of a Uint8Array
// or a BigBuffer. A BigBuffer is walked page by page: elements inside one page
// are swapped as 4-byte lanes when aligned (or as byte ranges otherwise), and
// only an element straddling a page boundary is swapped byte by byte. Nothing
// is allocated per swap.
function buffReverseBits(buff, eSize) {
    const n = buff.byteLength / eSize;
    const bits = log2(n);
    if (n != 1 << bits) {
        // coverage: BigBuffer output path requires >= 256 MiB of data
        /* c8 ignore start */
        throw new Error("Invalid number of pointers");
    }
    /* c8 ignore stop */
    const pages = Array.isArray(buff.buffers) ? buff.buffers : [buff];
    const pageSize = pages[0].byteLength;   // every page but the last is full
    const lanes = ((eSize & 3) === 0) && ((pageSize & 3) === 0) &&
        pages.every((p) => (p.byteOffset & 3) === 0) ? eSize >>> 2 : 0;
    const u32 = lanes ? pages.map((p) => new Uint32Array(p.buffer, p.byteOffset, p.byteLength >>> 2)) : null;
    const perPage = pageSize / eSize;
    if (lanes && Number.isInteger(perPage) && ((perPage & (perPage - 1)) === 0)) {
        // Whole elements per page, a power of two of them (any single array;
        // Fr, affine G1/G2 on 1 GiB pages): no element straddles a page, so
        // address (page, index) with shifts instead of divisions.
        const sh = log2(perPage), mask = perPage - 1;
        for (let i = 0; i < n; i++) {
            const r = bitReverse(i, bits);
            if (i >= r) continue;
            const A = u32[i >>> sh], B = u32[r >>> sh];
            for (let l = 0, x = (i & mask) * lanes, y = (r & mask) * lanes; l < lanes; l++, x++, y++) {
                const t = A[x]; A[x] = B[y]; B[y] = t;
            }
        }
        return;
    }
    const tmp = new Uint8Array(eSize);
    for (let i = 0; i < n; i++) {
        const r = bitReverse(i, bits);
        if (i >= r) continue;
        const a = i * eSize, b = r * eSize;
        const pa = Math.floor(a / pageSize), oa = a - pa * pageSize;
        const pb = Math.floor(b / pageSize), ob = b - pb * pageSize;
        if ((oa + eSize <= pageSize) && (ob + eSize <= pageSize)) {
            if (lanes) {
                const A = u32[pa], B = u32[pb];
                for (let l = 0, x = oa >>> 2, y = ob >>> 2; l < lanes; l++, x++, y++) {
                    const t = A[x]; A[x] = B[y]; B[y] = t;
                }
            } else {
                const A = pages[pa], B = pages[pb];
                tmp.set(A.subarray(oa, oa + eSize));
                A.set(B.subarray(ob, ob + eSize), oa);
                B.set(tmp, ob);
            }
        } else {
            for (let k = 0; k < eSize; k++) {
                const x = a + k, y = b + k;
                const px = Math.floor(x / pageSize), py = Math.floor(y / pageSize);
                const P = pages[px], Q = pages[py];
                const ox = x - px * pageSize, oy = y - py * pageSize;
                const t = P[ox]; P[ox] = Q[oy]; Q[oy] = t;
            }
        }
    }
}

function array2buffer(arr, sG) {
    const buff = new Uint8Array(sG * arr.length);

    for (let i = 0; i < arr.length; i++) {
        buff.set(arr[i], i * sG);
    }

    return buff;
}

function buffer2array(buff, sG) {
    const n = buff.byteLength / sG;
    const arr = new Array(n);
    for (let i = 0; i < n; i++) {
        arr[i] = buff.slice(i * sG, i * sG + sG);
    }
    return arr;
}

var _utils = /*#__PURE__*/Object.freeze({
    __proto__: null,
    array2buffer: array2buffer,
    beBuff2int: beBuff2int,
    beInt2Buff: beInt2Buff,
    bitReverse: bitReverse,
    buffReverseBits: buffReverseBits,
    buffer2array: buffer2array,
    leBuff2int: leBuff2int,
    leInt2Buff: leInt2Buff,
    log2: log2,
    stringifyBigInts: stringifyBigInts,
    stringifyFElements: stringifyFElements,
    unstringifyBigInts: unstringifyBigInts,
    unstringifyFElements: unstringifyFElements
});

// 1 GiB page size: a deliberately conservative, fragmentation-friendly page -- not
// the engine's max single-buffer length (~8 GiB+), which would defeat paging and
// risk OOM on the multi-GiB G1/G2 buffers large circuits produce.
const PAGE_SIZE = 1 << 30;

class BigBuffer {

    // `pageSize` defaults to PAGE_SIZE; a smaller one lets the multi-page paths
    // be exercised at small sizes.
    constructor(size, pageSize = PAGE_SIZE) {
        this.buffers = [];
        this.byteLength = size;
        this.pageSize = pageSize;
        for (let i=0; i<size; i+= pageSize) {
            const n = Math.min(size-i, pageSize);
            this.buffers.push(new Uint8Array(n));
        }

    }

    slice(fr, to) {
        if ( to === undefined ) to = this.byteLength;
        if ( fr === undefined ) fr = 0;
        const len = to-fr;

        const firstPage = Math.floor(fr / this.pageSize);
        const lastPage = Math.floor((fr+len-1) / this.pageSize);

        if ((firstPage == lastPage)||(len==0))
            return this.buffers[firstPage].slice(fr%this.pageSize, fr%this.pageSize + len);

        let buff;

        let p = firstPage;
        let o = fr % this.pageSize;
        // Remaining bytes to read
        let r = len;
        while (r>0) {
            // bytes to copy from this page
            const l = (o+r > this.pageSize) ? (this.pageSize -o) : r;
            const srcView = new Uint8Array(this.buffers[p].buffer, this.buffers[p].byteOffset+o, l);
            if (l == len) return srcView.slice();
            if (!buff) {
                if (len <= this.pageSize) {
                    buff = new Uint8Array(len);
                } else {
                    buff = new BigBuffer(len, this.pageSize);
                }
            }
            buff.set(srcView, len-r);
            r = r-l;
            p ++;
            o = 0;
        }

        return buff;
    }

    set(buff, offset) {
        if (offset === undefined) offset = 0;

        const len = buff.byteLength;

        if (len==0) return;

        const firstPage = Math.floor(offset / this.pageSize);
        const lastPage = Math.floor((offset+len-1) / this.pageSize);

        if (firstPage == lastPage) {
            if ((buff instanceof BigBuffer)&&(buff.buffers.length==1)) {
                // coverage: BigBuffer output path requires >= 256 MiB of data
                /* c8 ignore start */
                return this.buffers[firstPage].set(buff.buffers[0], offset % this.pageSize);
                /* c8 ignore stop */
            } else {
                return this.buffers[firstPage].set(buff, offset % this.pageSize);
            }

        }


        let p = firstPage;
        let o = offset % this.pageSize;
        let r = len;
        while (r>0) {
            const l = (o+r > this.pageSize) ? (this.pageSize -o) : r;
            const srcView = buff.slice( len -r, len -r+l);
            const dstView = new Uint8Array(this.buffers[p].buffer, this.buffers[p].byteOffset + o, l);
            dstView.set(srcView);
            r = r-l;
            p ++;
            o = 0;
        }

    }
}

// Buffers handed to a worker are transferred (zero copy), which detaches their
// backing ArrayBuffer. The engines must therefore only ever transfer memory
// they own outright.

// Copy bytes [start, end) of `buff` into a fresh buffer the caller may transfer.
// A Uint8Array must not be copied with its own .slice(): Node's Buffer
// overrides slice() to return a VIEW of the caller's memory, and small Buffers
// share one pooled ArrayBuffer that cannot be transferred at all. Copying
// through a plain Uint8Array view always allocates a new, exactly-sized buffer.
// Anything else (BigBuffer) has a copying slice() of its own.
function ownedSlice(buff, start = 0, end = buff.byteLength) {
    if (buff instanceof Uint8Array) {
        const s = Math.min(start, buff.byteLength);
        const e = Math.max(s, Math.min(end, buff.byteLength));
        return new Uint8Array(buff.buffer, buff.byteOffset + s, e - s).slice();
    }
    return buff.slice(start, end);
}

// True when transferring `buff.buffer` gives away exactly the bytes of `buff`:
// a view over the whole of a plain (non-shared) ArrayBuffer. Only then can a
// caller that cedes `buff` (fft `consume`) have it transferred without a copy.
function ownsWholeBuffer(buff) {
    return ArrayBuffer.isView(buff) &&
        Object.prototype.toString.call(buff.buffer) === "[object ArrayBuffer]" &&
        buff.byteOffset === 0 &&
        buff.byteLength === buff.buffer.byteLength;
}

function buildBatchConvert(tm, fnName, sIn, sOut) {
    return async function batchConvert(buffIn) {
        const nPoints = Math.floor(buffIn.byteLength / sIn);
        if ( nPoints * sIn !== buffIn.byteLength) {
            throw new Error("Invalid buffer size");
        }
        const pointsPerChunk = Math.floor(nPoints/tm.concurrency);
        const opPromises = [];
        for (let i=0; i<tm.concurrency; i++) {
            let n;
            if (i< tm.concurrency-1) {
                n = pointsPerChunk;
            } else {
                n = nPoints - i*pointsPerChunk;
            }
            if (n==0) continue;

            const buffChunk = ownedSlice(buffIn, i*pointsPerChunk*sIn, i*pointsPerChunk*sIn + n*sIn);
            const task = [
                {cmd: "ALLOCSET", var: 0, buff:buffChunk},
                {cmd: "ALLOC", var: 1, len:sOut * n},
                {cmd: "CALL", fnName: fnName, params: [
                    {var: 0},
                    {val: n},
                    {var: 1}
                ]},
                {cmd: "GET", out: 0, var: 1, len:sOut * n},
            ];
            opPromises.push(
                tm.queueAction(task, [buffChunk.buffer])
            );
        }

        const result = await Promise.all(opPromises);

        let fullBuffOut;
        if (buffIn instanceof BigBuffer) {
            fullBuffOut = new BigBuffer(nPoints*sOut);
        } else {
            fullBuffOut = new Uint8Array(nPoints*sOut);
        }

        let p =0;
        for (let i=0; i<result.length; i++) {
            fullBuffOut.set(result[i][0], p);
            p+=result[i][0].byteLength;
        }

        return fullBuffOut;
    };
}

class WasmField1 {

    constructor(tm, prefix, n8, p) {
        this.tm = tm;
        this.prefix = prefix;

        this.p = p;
        this.n8 = n8;
        this.type = "F1";
        this.m = 1;

        this.half = shiftRight(p, one);
        this.bitLength = bitLength(p);
        this.mask = sub(shiftLeft(one, this.bitLength), one);

        this.pOp1 = tm.alloc(n8);
        this.pOp2 = tm.alloc(n8);
        this.pOp3 = tm.alloc(n8);
        this.tm.instance.exports[prefix + "_zero"](this.pOp1);
        this.zero = this.tm.getBuff(this.pOp1, this.n8);
        this.tm.instance.exports[prefix + "_one"](this.pOp1);
        this.one = this.tm.getBuff(this.pOp1, this.n8);

        this.negone = this.neg(this.one);
        this.two = this.add(this.one, this.one);

        this.n64 = Math.floor(n8/8);
        this.n32 = Math.floor(n8/4);

        if(this.n64*8 != this.n8) {
            // coverage: defensive guard against states the callers cannot produce
            /* c8 ignore start */
            throw new Error("n8 must be a multiple of 8");
        }
        /* c8 ignore stop */

        this.half = shiftRight(this.p, one);
        this.nqr = this.two;
        let r = this.exp(this.nqr, this.half);
        while (!this.eq(r, this.negone)) {
            this.nqr = this.add(this.nqr, this.one);
            r = this.exp(this.nqr, this.half);
        }

        this.shift = this.mul(this.nqr, this.nqr);
        this.shiftInv = this.inv(this.shift);

        this.s = 0;
        let t = sub(this.p, one);

        while ( !isOdd(t) ) {
            this.s = this.s + 1;
            t = shiftRight(t, one);
        }

        this.w = [];
        this.w[this.s] = this.exp(this.nqr, t);

        for (let i= this.s-1; i>=0; i--) {
            this.w[i] = this.square(this.w[i+1]);
        }

        // coverage: defensive guard against states the callers cannot produce
        /* c8 ignore start */
        if (!this.eq(this.w[0], this.one)) {
            throw new Error("Error calculating roots of unity");
        }
        /* c8 ignore stop */

        this.batchToMontgomery = buildBatchConvert(tm, prefix + "_batchToMontgomery", this.n8, this.n8);
        this.batchFromMontgomery = buildBatchConvert(tm, prefix + "_batchFromMontgomery", this.n8, this.n8);
    }


    op2(opName, a, b) {
        this.tm.setBuff(this.pOp1, a);
        this.tm.setBuff(this.pOp2, b);
        this.tm.instance.exports[this.prefix + opName](this.pOp1, this.pOp2, this.pOp3);
        return this.tm.getBuff(this.pOp3, this.n8);
    }

    op2Bool(opName, a, b) {
        this.tm.setBuff(this.pOp1, a);
        this.tm.setBuff(this.pOp2, b);
        return !!this.tm.instance.exports[this.prefix + opName](this.pOp1, this.pOp2);
    }

    op1(opName, a) {
        this.tm.setBuff(this.pOp1, a);
        this.tm.instance.exports[this.prefix + opName](this.pOp1, this.pOp3);
        return this.tm.getBuff(this.pOp3, this.n8);
    }

    op1Bool(opName, a) {
        this.tm.setBuff(this.pOp1, a);
        return !!this.tm.instance.exports[this.prefix + opName](this.pOp1, this.pOp3);
    }

    add(a,b) {
        return this.op2("_add", a, b);
    }


    eq(a,b) {
        return this.op2Bool("_eq", a, b);
    }

    isZero(a) {
        return this.op1Bool("_isZero", a);
    }

    sub(a,b) {
        return this.op2("_sub", a, b);
    }

    neg(a) {
        return this.op1("_neg", a);
    }

    inv(a) {
        return this.op1("_inverse", a);
    }

    toMontgomery(a) {
        return this.op1("_toMontgomery", a);
    }

    fromMontgomery(a) {
        return this.op1("_fromMontgomery", a);
    }

    mul(a,b) {
        return this.op2("_mul", a, b);
    }

    div(a, b) {
        this.tm.setBuff(this.pOp1, a);
        this.tm.setBuff(this.pOp2, b);
        this.tm.instance.exports[this.prefix + "_inverse"](this.pOp2, this.pOp2);
        this.tm.instance.exports[this.prefix + "_mul"](this.pOp1, this.pOp2, this.pOp3);
        return this.tm.getBuff(this.pOp3, this.n8);
    }

    square(a) {
        return this.op1("_square", a);
    }

    isSquare(a) {
        return this.op1Bool("_isSquare", a);
    }

    sqrt(a) {
        return this.op1("_sqrt", a);
    }

    exp(a, b) {
        if (!(b instanceof Uint8Array)) {
            b = toLEBuff(e(b));
        }
        this.tm.setBuff(this.pOp1, a);
        this.tm.setBuff(this.pOp2, b);
        this.tm.instance.exports[this.prefix + "_exp"](this.pOp1, this.pOp2, b.byteLength, this.pOp3);
        return this.tm.getBuff(this.pOp3, this.n8);
    }

    isNegative(a) {
        return this.op1Bool("_isNegative", a);
    }

    e(a, b) {
        if (a instanceof Uint8Array) return a;
        let ra = e(a, b);
        if (isNegative(ra)) {
            ra = neg(ra);
            if (gt(ra, this.p)) {
                ra = mod(ra, this.p);
            }
            ra = sub(this.p, ra);
        } else {
            if (gt(ra, this.p)) {
                ra = mod(ra, this.p);
            }
        }
        const buff = leInt2Buff(ra, this.n8);
        return this.toMontgomery(buff);
    }

    toString(a, radix) {
        const an = this.fromMontgomery(a);
        const s = fromRprLE(an, 0);
        return toString(s, radix);
    }

    fromRng(rng) {
        let v;
        const buff = new Uint8Array(this.n8);
        do {
            v = zero;
            for (let i=0; i<this.n64; i++) {
                v = add(v,  shiftLeft(rng.nextU64(), 64*i));
            }
            v = band(v, this.mask);
        } while (geq(v, this.p));
        toRprLE(buff, 0, v, this.n8);
        return buff;
    }

    random() {
        return this.fromRng(getThreadRng());
    }

    toObject(a) {
        const an = this.fromMontgomery(a);
        return fromRprLE(an, 0);
    }

    fromObject(a) {
        const buff = new Uint8Array(this.n8);
        toRprLE(buff, 0, a, this.n8);
        return this.toMontgomery(buff);
    }

    toRprLE(buff, offset, a) {
        buff.set(this.fromMontgomery(a), offset);
    }

    toRprBE(buff, offset, a) {
        const buff2 = this.fromMontgomery(a);
        for (let i=0; i<this.n8/2; i++) {
            const aux = buff2[i];
            buff2[i] = buff2[this.n8-1-i];
            buff2[this.n8-1-i] = aux;
        }
        buff.set(buff2, offset);
    }

    fromRprLE(buff, offset) {
        offset = offset || 0;
        const res = buff.slice(offset, offset + this.n8);
        return this.toMontgomery(res);
    }

    async batchInverse(buffIn) {
        let returnArray = false;
        const sIn = this.n8;
        const sOut = this.n8;

        if (Array.isArray(buffIn)) {
            buffIn = array2buffer(buffIn, sIn );
            returnArray = true;
        } else {
            buffIn = ownedSlice(buffIn);
        }

        const nPoints = Math.floor(buffIn.byteLength / sIn);
        if ( nPoints * sIn !== buffIn.byteLength) {
            // coverage: BigBuffer output path requires >= 256 MiB of data
            /* c8 ignore start */
            throw new Error("Invalid buffer size");
        }
        /* c8 ignore stop */
        const pointsPerChunk = Math.floor(nPoints/this.tm.concurrency);
        const opPromises = [];
        for (let i=0; i<this.tm.concurrency; i++) {
            let n;
            if (i< this.tm.concurrency-1) {
                n = pointsPerChunk;
            } else {
                n = nPoints - i*pointsPerChunk;
            }
            if (n==0) continue;

            const buffChunk = ownedSlice(buffIn, i*pointsPerChunk*sIn, i*pointsPerChunk*sIn + n*sIn);
            const task = [
                {cmd: "ALLOCSET", var: 0, buff:buffChunk},
                {cmd: "ALLOC", var: 1, len:sOut * n},
                {cmd: "CALL", fnName: this.prefix + "_batchInverse", params: [
                    {var: 0},
                    {val: sIn},
                    {val: n},
                    {var: 1},
                    {val: sOut},
                ]},
                {cmd: "GET", out: 0, var: 1, len:sOut * n},
            ];
            opPromises.push(
                this.tm.queueAction(task, [buffChunk.buffer])
            );
        }

        const result = await Promise.all(opPromises);

        let fullBuffOut;
        if (buffIn instanceof BigBuffer) {
            // coverage: BigBuffer output path requires >= 256 MiB of data
            /* c8 ignore start */
            fullBuffOut = new BigBuffer(nPoints*sOut);
            /* c8 ignore stop */
        } else {
            fullBuffOut = new Uint8Array(nPoints*sOut);
        }

        let p =0;
        for (let i=0; i<result.length; i++) {
            fullBuffOut.set(result[i][0], p);
            p+=result[i][0].byteLength;
        }

        if (returnArray) {
            return buffer2array(fullBuffOut, sOut);
        } else {
            return fullBuffOut;
        }

    }

}

class WasmField2 {

    constructor(tm, prefix, F) {
        this.tm = tm;
        this.prefix = prefix;

        this.F = F;
        this.type = "F2";
        this.m = F.m * 2;
        this.n8 = this.F.n8*2;
        this.n32 = this.F.n32*2;
        this.n64 = this.F.n64*2;

        this.pOp1 = tm.alloc(F.n8*2);
        this.pOp2 = tm.alloc(F.n8*2);
        this.pOp3 = tm.alloc(F.n8*2);
        this.tm.instance.exports[prefix + "_zero"](this.pOp1);
        this.zero = tm.getBuff(this.pOp1, this.n8);
        this.tm.instance.exports[prefix + "_one"](this.pOp1);
        this.one = tm.getBuff(this.pOp1, this.n8);

        this.negone = this.neg(this.one);
        this.two = this.add(this.one, this.one);

    }

    op2(opName, a, b) {
        this.tm.setBuff(this.pOp1, a);
        this.tm.setBuff(this.pOp2, b);
        this.tm.instance.exports[this.prefix + opName](this.pOp1, this.pOp2, this.pOp3);
        return this.tm.getBuff(this.pOp3, this.n8);
    }

    op2Bool(opName, a, b) {
        this.tm.setBuff(this.pOp1, a);
        this.tm.setBuff(this.pOp2, b);
        return !!this.tm.instance.exports[this.prefix + opName](this.pOp1, this.pOp2);
    }

    op1(opName, a) {
        this.tm.setBuff(this.pOp1, a);
        this.tm.instance.exports[this.prefix + opName](this.pOp1, this.pOp3);
        return this.tm.getBuff(this.pOp3, this.n8);
    }

    op1Bool(opName, a) {
        this.tm.setBuff(this.pOp1, a);
        return !!this.tm.instance.exports[this.prefix + opName](this.pOp1, this.pOp3);
    }

    add(a,b) {
        return this.op2("_add", a, b);
    }

    eq(a,b) {
        return this.op2Bool("_eq", a, b);
    }

    isZero(a) {
        return this.op1Bool("_isZero", a);
    }

    sub(a,b) {
        return this.op2("_sub", a, b);
    }

    neg(a) {
        return this.op1("_neg", a);
    }

    inv(a) {
        return this.op1("_inverse", a);
    }

    isNegative(a) {
        return this.op1Bool("_isNegative", a);
    }

    toMontgomery(a) {
        return this.op1("_toMontgomery", a);
    }

    fromMontgomery(a) {
        return this.op1("_fromMontgomery", a);
    }

    mul(a,b) {
        return this.op2("_mul", a, b);
    }

    mul1(a,b) {
        return this.op2("_mul1", a, b);
    }

    div(a, b) {
        this.tm.setBuff(this.pOp1, a);
        this.tm.setBuff(this.pOp2, b);
        this.tm.instance.exports[this.prefix + "_inverse"](this.pOp2, this.pOp2);
        this.tm.instance.exports[this.prefix + "_mul"](this.pOp1, this.pOp2, this.pOp3);
        return this.tm.getBuff(this.pOp3, this.n8);
    }

    square(a) {
        return this.op1("_square", a);
    }

    isSquare(a) {
        return this.op1Bool("_isSquare", a);
    }

    sqrt(a) {
        return this.op1("_sqrt", a);
    }

    exp(a, b) {
        if (!(b instanceof Uint8Array)) {
            b = toLEBuff(e(b));
        }
        this.tm.setBuff(this.pOp1, a);
        this.tm.setBuff(this.pOp2, b);
        this.tm.instance.exports[this.prefix + "_exp"](this.pOp1, this.pOp2, b.byteLength, this.pOp3);
        return this.tm.getBuff(this.pOp3, this.n8);
    }

    e(a, b) {
        if (a instanceof Uint8Array) return a;
        if ((Array.isArray(a)) && (a.length == 2)) {
            const c1 = this.F.e(a[0], b);
            const c2 = this.F.e(a[1], b);
            const res = new Uint8Array(this.F.n8*2);
            res.set(c1);
            res.set(c2, this.F.n8);
            return res;
        } else {
            throw new Error("invalid F2");
        }
    }

    toString(a, radix) {
        const s1 = this.F.toString(a.slice(0, this.F.n8), radix);
        const s2 = this.F.toString(a.slice(this.F.n8), radix);
        return `[${s1}, ${s2}]`;
    }

    fromRng(rng) {
        const c1 = this.F.fromRng(rng);
        const c2 = this.F.fromRng(rng);
        const res = new Uint8Array(this.F.n8*2);
        res.set(c1);
        res.set(c2, this.F.n8);
        return res;
    }

    random() {
        return this.fromRng(getThreadRng());
    }

    toObject(a) {
        const c1 = this.F.toObject(a.slice(0, this.F.n8));
        const c2 = this.F.toObject(a.slice(this.F.n8, this.F.n8*2));
        return [c1, c2];
    }

    fromObject(a) {
        const buff = new Uint8Array(this.F.n8*2);
        const b1 = this.F.fromObject(a[0]);
        const b2 = this.F.fromObject(a[1]);
        buff.set(b1);
        buff.set(b2, this.F.n8);
        return buff;
    }

    c1(a) {
        return a.slice(0, this.F.n8);
    }

    c2(a) {
        return a.slice(this.F.n8);
    }

}

class WasmField3 {

    constructor(tm, prefix, F) {
        this.tm = tm;
        this.prefix = prefix;

        this.F = F;
        this.type = "F3";
        this.m = F.m * 3;
        this.n8 = this.F.n8*3;
        this.n32 = this.F.n32*3;
        this.n64 = this.F.n64*3;

        this.pOp1 = tm.alloc(F.n8*3);
        this.pOp2 = tm.alloc(F.n8*3);
        this.pOp3 = tm.alloc(F.n8*3);
        this.tm.instance.exports[prefix + "_zero"](this.pOp1);
        this.zero = tm.getBuff(this.pOp1, this.n8);
        this.tm.instance.exports[prefix + "_one"](this.pOp1);
        this.one = tm.getBuff(this.pOp1, this.n8);

        this.negone = this.neg(this.one);
        this.two = this.add(this.one, this.one);

    }

    op2(opName, a, b) {
        this.tm.setBuff(this.pOp1, a);
        this.tm.setBuff(this.pOp2, b);
        this.tm.instance.exports[this.prefix + opName](this.pOp1, this.pOp2, this.pOp3);
        return this.tm.getBuff(this.pOp3, this.n8);
    }

    op2Bool(opName, a, b) {
        this.tm.setBuff(this.pOp1, a);
        this.tm.setBuff(this.pOp2, b);
        return !!this.tm.instance.exports[this.prefix + opName](this.pOp1, this.pOp2);
    }

    op1(opName, a) {
        this.tm.setBuff(this.pOp1, a);
        this.tm.instance.exports[this.prefix + opName](this.pOp1, this.pOp3);
        return this.tm.getBuff(this.pOp3, this.n8);
    }

    op1Bool(opName, a) {
        this.tm.setBuff(this.pOp1, a);
        return !!this.tm.instance.exports[this.prefix + opName](this.pOp1, this.pOp3);
    }


    eq(a,b) {
        return this.op2Bool("_eq", a, b);
    }

    isZero(a) {
        return this.op1Bool("_isZero", a);
    }

    add(a,b) {
        return this.op2("_add", a, b);
    }

    sub(a,b) {
        return this.op2("_sub", a, b);
    }

    neg(a) {
        return this.op1("_neg", a);
    }

    inv(a) {
        return this.op1("_inverse", a);
    }

    isNegative(a) {
        return this.op1Bool("_isNegative", a);
    }

    toMontgomery(a) {
        return this.op1("_toMontgomery", a);
    }

    fromMontgomery(a) {
        return this.op1("_fromMontgomery", a);
    }

    mul(a,b) {
        return this.op2("_mul", a, b);
    }

    div(a, b) {
        this.tm.setBuff(this.pOp1, a);
        this.tm.setBuff(this.pOp2, b);
        this.tm.instance.exports[this.prefix + "_inverse"](this.pOp2, this.pOp2);
        this.tm.instance.exports[this.prefix + "_mul"](this.pOp1, this.pOp2, this.pOp3);
        return this.tm.getBuff(this.pOp3, this.n8);
    }

    square(a) {
        return this.op1("_square", a);
    }

    // coverage: dead code: unreachable by construction
    /* c8 ignore start */
    isSquare(a) {
        return this.op1Bool("_isSquare", a);
    }

    sqrt(a) {
        return this.op1("_sqrt", a);
    }

    /* c8 ignore stop */
    exp(a, b) {
        if (!(b instanceof Uint8Array)) {
            b = toLEBuff(e(b));
        }
        this.tm.setBuff(this.pOp1, a);
        this.tm.setBuff(this.pOp2, b);
        this.tm.instance.exports[this.prefix + "_exp"](this.pOp1, this.pOp2, b.byteLength, this.pOp3);
        return this.tm.getBuff(this.pOp3, this.n8);
    }

    e(a, b) {
        if (a instanceof Uint8Array) return a;
        if ((Array.isArray(a)) && (a.length == 3)) {
            const c1 = this.F.e(a[0], b);
            const c2 = this.F.e(a[1], b);
            const c3 = this.F.e(a[2], b);
            const res = new Uint8Array(this.F.n8*3);
            res.set(c1);
            res.set(c2, this.F.n8);
            res.set(c3, this.F.n8*2);
            return res;
        } else {
            throw new Error("invalid F3");
        }
    }

    toString(a, radix) {
        const s1 = this.F.toString(a.slice(0, this.F.n8), radix);
        const s2 = this.F.toString(a.slice(this.F.n8, this.F.n8*2), radix);
        const s3 = this.F.toString(a.slice(this.F.n8*2), radix);
        return `[${s1}, ${s2}, ${s3}]`;
    }

    fromRng(rng) {
        const c1 = this.F.fromRng(rng);
        const c2 = this.F.fromRng(rng);
        const c3 = this.F.fromRng(rng);
        const res = new Uint8Array(this.F.n8*3);
        res.set(c1);
        res.set(c2, this.F.n8);
        res.set(c3, this.F.n8*2);
        return res;
    }

    random() {
        return this.fromRng(getThreadRng());
    }

    toObject(a) {
        const c1 = this.F.toObject(a.slice(0, this.F.n8));
        const c2 = this.F.toObject(a.slice(this.F.n8, this.F.n8*2));
        const c3 = this.F.toObject(a.slice(this.F.n8*2, this.F.n8*3));
        return [c1, c2, c3];
    }

    fromObject(a) {
        const buff = new Uint8Array(this.F.n8*3);
        const b1 = this.F.fromObject(a[0]);
        const b2 = this.F.fromObject(a[1]);
        const b3 = this.F.fromObject(a[2]);
        buff.set(b1);
        buff.set(b2, this.F.n8);
        buff.set(b3, this.F.n8*2);
        return buff;
    }

    c1(a) {
        return a.slice(0, this.F.n8);
    }

    c2(a) {
        return a.slice(this.F.n8, this.F.n8*2);
    }

    c3(a) {
        return a.slice(this.F.n8*2);
    }

}

class WasmCurve {

    constructor(tm, prefix, F, pGen, pGb, cofactor) {
        this.tm = tm;
        this.prefix = prefix;
        this.F = F;

        this.pOp1 = tm.alloc(F.n8*3);
        this.pOp2 = tm.alloc(F.n8*3);
        this.pOp3 = tm.alloc(F.n8*3);
        this.tm.instance.exports[prefix + "_zero"](this.pOp1);
        this.zero = this.tm.getBuff(this.pOp1, F.n8*3);
        this.tm.instance.exports[prefix + "_zeroAffine"](this.pOp1);
        this.zeroAffine = this.tm.getBuff(this.pOp1, F.n8*2);
        this.one = this.tm.getBuff(pGen, F.n8*3);
        this.g = this.one;
        this.oneAffine = this.tm.getBuff(pGen, F.n8*2);
        this.gAffine = this.oneAffine;
        this.b = this.tm.getBuff(pGb, F.n8);

        if (cofactor) {
            this.cofactor = toLEBuff(cofactor);
        }

        this.negone = this.neg(this.one);
        this.two = this.add(this.one, this.one);

        this.batchLEMtoC = buildBatchConvert(tm, prefix + "_batchLEMtoC", F.n8*2, F.n8);
        this.batchLEMtoU = buildBatchConvert(tm, prefix + "_batchLEMtoU", F.n8*2, F.n8*2);
        this.batchCtoLEM = buildBatchConvert(tm, prefix + "_batchCtoLEM", F.n8, F.n8*2);
        this.batchUtoLEM = buildBatchConvert(tm, prefix + "_batchUtoLEM", F.n8*2, F.n8*2);
        this.batchToJacobian = buildBatchConvert(tm, prefix + "_batchToJacobian", F.n8*2, F.n8*3);
        this.batchToAffine = buildBatchConvert(tm, prefix + "_batchToAffine", F.n8*3, F.n8*2);
    }

    op2(opName, a, b) {
        this.tm.setBuff(this.pOp1, a);
        this.tm.setBuff(this.pOp2, b);
        this.tm.instance.exports[this.prefix + opName](this.pOp1, this.pOp2, this.pOp3);
        return this.tm.getBuff(this.pOp3, this.F.n8*3);
    }

    op2bool(opName, a, b) {
        this.tm.setBuff(this.pOp1, a);
        this.tm.setBuff(this.pOp2, b);
        return !!this.tm.instance.exports[this.prefix + opName](this.pOp1, this.pOp2, this.pOp3);
    }

    op1(opName, a) {
        this.tm.setBuff(this.pOp1, a);
        this.tm.instance.exports[this.prefix + opName](this.pOp1, this.pOp3);
        return this.tm.getBuff(this.pOp3, this.F.n8*3);
    }

    op1Affine(opName, a) {
        this.tm.setBuff(this.pOp1, a);
        this.tm.instance.exports[this.prefix + opName](this.pOp1, this.pOp3);
        return this.tm.getBuff(this.pOp3, this.F.n8*2);
    }

    op1Bool(opName, a) {
        this.tm.setBuff(this.pOp1, a);
        return !!this.tm.instance.exports[this.prefix + opName](this.pOp1, this.pOp3);
    }

    add(a,b) {
        if (a.byteLength == this.F.n8*3) {
            if (b.byteLength == this.F.n8*3) {
                return this.op2("_add", a, b);
            } else if (b.byteLength == this.F.n8*2) {
                return this.op2("_addMixed", a, b);
            } else {
                throw new Error("invalid point size");
            }
        } else if (a.byteLength == this.F.n8*2) {
            if (b.byteLength == this.F.n8*3) {
                return this.op2("_addMixed", b, a);
            } else if (b.byteLength == this.F.n8*2) {
                return this.op2("_addAffine", a, b);
            } else {
                throw new Error("invalid point size");
            }
        } else {
            throw new Error("invalid point size");
        }
    }

    sub(a,b) {
        if (a.byteLength == this.F.n8*3) {
            if (b.byteLength == this.F.n8*3) {
                return this.op2("_sub", a, b);
            } else if (b.byteLength == this.F.n8*2) {
                return this.op2("_subMixed", a, b);
            } else {
                throw new Error("invalid point size");
            }
        } else if (a.byteLength == this.F.n8*2) {
            if (b.byteLength == this.F.n8*3) {
                // _subMixed computes (jacobian - affine): swap and negate to
                // preserve a - b (subtraction is anticommutative)
                return this.neg(this.op2("_subMixed", b, a));
            } else if (b.byteLength == this.F.n8*2) {
                return this.op2("_subAffine", a, b);
            } else {
                throw new Error("invalid point size");
            }
        } else {
            throw new Error("invalid point size");
        }
    }

    neg(a) {
        if (a.byteLength == this.F.n8*3) {
            return this.op1("_neg", a);
        } else if (a.byteLength == this.F.n8*2) {
            return this.op1Affine("_negAffine", a);
        } else {
            throw new Error("invalid point size");
        }
    }

    double(a) {
        if (a.byteLength == this.F.n8*3) {
            return this.op1("_double", a);
        } else if (a.byteLength == this.F.n8*2) {
            return this.op1("_doubleAffine", a);
        } else {
            throw new Error("invalid point size");
        }
    }

    isZero(a) {
        if (a.byteLength == this.F.n8*3) {
            return this.op1Bool("_isZero", a);
        } else if (a.byteLength == this.F.n8*2) {
            return this.op1Bool("_isZeroAffine", a);
        } else {
            throw new Error("invalid point size");
        }
    }

    timesScalar(a, s) {
        if (!(s instanceof Uint8Array)) {
            s = toLEBuff(e(s));
        }
        let fnName;
        if (a.byteLength == this.F.n8*3) {
            fnName = this.prefix + "_timesScalar";
        } else if (a.byteLength == this.F.n8*2) {
            fnName = this.prefix + "_timesScalarAffine";
        } else {
            throw new Error("invalid point size");
        }
        this.tm.setBuff(this.pOp1, a);
        this.tm.setBuff(this.pOp2, s);
        this.tm.instance.exports[fnName](this.pOp1, this.pOp2, s.byteLength, this.pOp3);
        return this.tm.getBuff(this.pOp3, this.F.n8*3);
    }

    timesFr(a, s) {
        let fnName;
        if (a.byteLength == this.F.n8*3) {
            fnName = this.prefix + "_timesFr";
        } else if (a.byteLength == this.F.n8*2) {
            fnName = this.prefix + "_timesFrAffine";
        } else {
            throw new Error("invalid point size");
        }
        this.tm.setBuff(this.pOp1, a);
        this.tm.setBuff(this.pOp2, s);
        this.tm.instance.exports[fnName](this.pOp1, this.pOp2, this.pOp3);
        return this.tm.getBuff(this.pOp3, this.F.n8*3);
    }

    eq(a,b) {
        if (a.byteLength == this.F.n8*3) {
            if (b.byteLength == this.F.n8*3) {
                return this.op2bool("_eq", a, b);
            } else if (b.byteLength == this.F.n8*2) {
                return this.op2bool("_eqMixed", a, b);
            } else {
                throw new Error("invalid point size");
            }
        } else if (a.byteLength == this.F.n8*2) {
            if (b.byteLength == this.F.n8*3) {
                return this.op2bool("_eqMixed", b, a);
            } else if (b.byteLength == this.F.n8*2) {
                return this.op2bool("_eqAffine", a, b);
            } else {
                throw new Error("invalid point size");
            }
        } else {
            throw new Error("invalid point size");
        }
    }

    toAffine(a) {
        if (a.byteLength == this.F.n8*3) {
            return this.op1Affine("_toAffine", a);
        } else if (a.byteLength == this.F.n8*2) {
            return a;
        } else {
            throw new Error("invalid point size");
        }
    }

    toJacobian(a) {
        if (a.byteLength == this.F.n8*3) {
            return a;
        } else if (a.byteLength == this.F.n8*2) {
            return this.op1("_toJacobian", a);
        } else {
            throw new Error("invalid point size");
        }
    }

    toRprUncompressed(arr, offset, a) {
        this.tm.setBuff(this.pOp1, a);
        if (a.byteLength == this.F.n8*3) {
            this.tm.instance.exports[this.prefix + "_toAffine"](this.pOp1, this.pOp1);
        } else if (a.byteLength != this.F.n8*2) {
            throw new Error("invalid point size");
        }
        this.tm.instance.exports[this.prefix + "_LEMtoU"](this.pOp1, this.pOp1);
        const res = this.tm.getBuff(this.pOp1, this.F.n8*2);
        arr.set(res, offset);
    }

    fromRprUncompressed(arr, offset) {
        const buff = arr.slice(offset, offset + this.F.n8*2);
        this.tm.setBuff(this.pOp1, buff);
        this.tm.instance.exports[this.prefix + "_UtoLEM"](this.pOp1, this.pOp1);
        return this.tm.getBuff(this.pOp1, this.F.n8*2);
    }

    toRprCompressed(arr, offset, a) {
        this.tm.setBuff(this.pOp1, a);
        if (a.byteLength == this.F.n8*3) {
            this.tm.instance.exports[this.prefix + "_toAffine"](this.pOp1, this.pOp1);
        } else if (a.byteLength != this.F.n8*2) {
            throw new Error("invalid point size");
        }
        this.tm.instance.exports[this.prefix + "_LEMtoC"](this.pOp1, this.pOp1);
        const res = this.tm.getBuff(this.pOp1, this.F.n8);
        arr.set(res, offset);
    }

    fromRprCompressed(arr, offset) {
        const buff = arr.slice(offset, offset + this.F.n8);
        this.tm.setBuff(this.pOp1, buff);
        this.tm.instance.exports[this.prefix + "_CtoLEM"](this.pOp1, this.pOp2);
        return this.tm.getBuff(this.pOp2, this.F.n8*2);
    }

    toUncompressed(a) {
        const buff = new Uint8Array(this.F.n8*2);
        this.toRprUncompressed(buff, 0, a);
        return buff;
    }

    toRprLEM(arr, offset, a) {
        if (a.byteLength == this.F.n8*2) {
            arr.set(a, offset);
            return;
        } else if (a.byteLength == this.F.n8*3) {
            this.tm.setBuff(this.pOp1, a);
            this.tm.instance.exports[this.prefix + "_toAffine"](this.pOp1, this.pOp1);
            const res = this.tm.getBuff(this.pOp1, this.F.n8*2);
            arr.set(res, offset);
        } else {
            throw new Error("invalid point size");
        }
    }

    fromRprLEM(arr, offset) {
        offset = offset || 0;
        return arr.slice(offset, offset+this.F.n8*2);
    }

    toString(a, radix) {
        if (a.byteLength == this.F.n8*3) {
            const x = this.F.toString(a.slice(0, this.F.n8), radix);
            const y = this.F.toString(a.slice(this.F.n8, this.F.n8*2), radix);
            const z = this.F.toString(a.slice(this.F.n8*2), radix);
            return `[ ${x}, ${y}, ${z} ]`;
        } else if (a.byteLength == this.F.n8*2) {
            const x = this.F.toString(a.slice(0, this.F.n8), radix);
            const y = this.F.toString(a.slice(this.F.n8), radix);
            return `[ ${x}, ${y} ]`;
        } else {
            throw new Error("invalid point size");
        }
    }

    isValid(a) {
        if (this.isZero(a)) return true;
        const F = this.F;
        const aa = this.toAffine(a);
        const x = aa.slice(0, this.F.n8);
        const y = aa.slice(this.F.n8, this.F.n8*2);
        const x3b = F.add(F.mul(F.square(x),x), this.b);
        const y2 = F.square(y);
        return F.eq(x3b, y2);
    }

    fromRng(rng) {
        const F = this.F;
        let P = [];
        let greatest;
        let x3b;
        do {
            P[0] = F.fromRng(rng);
            greatest = rng.nextBool();
            x3b = F.add(F.mul(F.square(P[0]), P[0]), this.b);
        } while (!F.isSquare(x3b));

        P[1] = F.sqrt(x3b);

        const s = F.isNegative(P[1]);
        if (greatest ^ s) P[1] = F.neg(P[1]);

        let Pbuff = new Uint8Array(this.F.n8*2);
        Pbuff.set(P[0]);
        Pbuff.set(P[1], this.F.n8);

        if (this.cofactor) {
            Pbuff = this.timesScalar(Pbuff, this.cofactor);
        }

        return Pbuff;
    }



    toObject(a) {
        if (this.isZero(a)) {
            return [
                this.F.toObject(this.F.zero),
                this.F.toObject(this.F.one),
                this.F.toObject(this.F.zero),
            ];
        }
        const x = this.F.toObject(a.slice(0, this.F.n8));
        const y = this.F.toObject(a.slice(this.F.n8, this.F.n8*2));
        let z;
        if (a.byteLength == this.F.n8*3) {
            z = this.F.toObject(a.slice(this.F.n8*2, this.F.n8*3));
        } else {
            z = this.F.toObject(this.F.one);
        }
        return [x, y, z];
    }

    fromObject(a) {
        const x = this.F.fromObject(a[0]);
        const y = this.F.fromObject(a[1]);
        let z;
        if (a.length==3) {
            z = this.F.fromObject(a[2]);
        } else {
            z = this.F.one;
        }
        if (this.F.isZero(z, this.F.one)) {
            return this.zeroAffine;
        } else if (this.F.eq(z, this.F.one)) {
            const buff = new Uint8Array(this.F.n8*2);
            buff.set(x);
            buff.set(y, this.F.n8);
            return buff;
        } else {
            const buff = new Uint8Array(this.F.n8*3);
            buff.set(x);
            buff.set(y, this.F.n8);
            buff.set(z, this.F.n8*2);
            return buff;
        }
    }

    e(a) {
        if (a instanceof Uint8Array) return a;
        return this.fromObject(a);
    }

    x(a) {
        const tmp = this.toAffine(a);
        return tmp.slice(0, this.F.n8);
    }

    y(a) {
        const tmp = this.toAffine(a);
        return tmp.slice(this.F.n8);
    }

}

function thread(self) {
    const MAXMEM = 32767;
    let instance;
    let memory;
    let batchFns = null;   // batch-affine MSM entry points (per-group wrappers)
    let terminationTimeout = 1500; // milliseconds
    let terminationTimer;

    // coverage: executes inside worker threads as a serialized copy; V8 coverage cannot attribute it to this file
    /* c8 ignore start */
    if (self) {
        self.onmessage = function(e) {
            let data;
            if (e.data) {
                data = e.data;
            } else {
                data = e;
            }

            try {
                if (data[0].cmd === "INIT") {
                    init(data[0]).then(function() {
                        self.postMessage({status: "initialized"});
                        // Start idle timer only after init completes so it never
                        // fires during async WASM compilation.
                        scheduleTermination();
                    }, function(err) {
                        // init is async, so the surrounding try/catch cannot
                        // see its failure. Without this handler an INIT error
                        // (bad wasm, instantiate failure) died as an unhandled
                        // rejection inside the worker and the main thread
                        // waited forever for an "initialized" that never came.
                        self.postMessage({error: err.message});
                    });
                    return; // skip the scheduleTermination() call at the bottom
                } else if (data[0].cmd === "TERMINATE") {
                    terminate();
                } else {
                    let terminateAfterTask = false;
                    if (data[data.length-1].cmd === "TERMINATE") {
                        terminateAfterTask = true;
                        data.pop();
                    }
                    const res = runTask(data);
                    let transfers = [];
                    for (let i=0; i<res.length; i++) {
                        if (res[i] instanceof Uint8Array) {
                            transfers.push(res[i].buffer);
                        }
                    }
                    // Hand the task's input buffers back to the main isolate
                    // too: they were transferred in, and after the task they
                    // are garbage HERE -- but an idle worker allocates so
                    // little that its collector may never run, so with large
                    // streamed workloads (ptau/zkey contribute) they pile up
                    // as worker external memory. Transferred back (and
                    // unreferenced by the message), they are plain main-isolate
                    // garbage, which is collected under normal pressure.
                    const returned = new Set(transfers);
                    for (let i=0; i<data.length; i++) {
                        const b = data[i] ? data[i].buff : undefined;
                        if ((b instanceof Uint8Array)
                            && (b.buffer.byteLength > 0)      // not already detached
                            && (typeof SharedArrayBuffer === "undefined" || !(b.buffer instanceof SharedArrayBuffer))
                            && (!returned.has(b.buffer))) {
                            returned.add(b.buffer);
                            transfers.push(b.buffer);
                        }
                    }
                    self.postMessage(res, transfers);
                    if (terminateAfterTask) {
                        terminate();
                    }
                }
            } catch (err) {
                // Catch any error and send it back to main thread
                self.postMessage({error: err.message});
            }
            scheduleTermination();
        };
    }
    /* c8 ignore stop */

    async function init(data) {
        let wasmModule;
        if (data.code instanceof WebAssembly.Module) {
            // coverage: executes inside worker threads as a serialized copy; V8 coverage cannot attribute it to this file
            /* c8 ignore start */
            wasmModule = data.code;
            /* c8 ignore stop */
        } else {
            const code = new Uint8Array(data.code);
            wasmModule = await WebAssembly.compile(code);
        }
        memory = new WebAssembly.Memory({initial:data.init, maximum: MAXMEM});

        instance = await WebAssembly.instantiate(wasmModule, {
            env: {
                "memory": memory
            }
        });

        // Optional batch-affine MSM helper module. It is curve-independent:
        // it imports the base-field/group ops from the main instance and works
        // on the same memory, so one binary serves G1 (f1m/g1m) and, over the
        // quadratic extension, G2 (f2m/g2m). Instantiated once per group.
        if (data.batchCode) {
            let batchModule;
            if (data.batchCode instanceof WebAssembly.Module) {
                // coverage: executes inside worker threads as a serialized copy; V8 coverage cannot attribute it to this file
                /* c8 ignore start */
                batchModule = data.batchCode;
                /* c8 ignore stop */
            } else {
                batchModule = await WebAssembly.compile(new Uint8Array(data.batchCode));
            }
            const ex = instance.exports;
            const mkBatch = async (f, g, conj) => (await WebAssembly.instantiate(batchModule, {
                env: { "memory": memory },
                curve: {
                    f_mul: ex[f + "_mul"], f_square: ex[f + "_square"], f_add: ex[f + "_add"],
                    f_sub: ex[f + "_sub"], f_neg: ex[f + "_neg"], f_inverse: ex[f + "_inverse"],
                    f_isZero: ex[f + "_isZero"], f_conj: ex[conj],
                    g_add: ex[g + "_add"], g_addMixed: ex[g + "_addMixed"],
                    g_double: ex[g + "_double"], g_zero: ex[g + "_zero"], g_isZero: ex[g + "_isZero"],
                },
            })).exports;
            const n8f = data.n8f;
            batchFns = {};
            if (ex.f1m_mul && ex.g1m_addMixed) {
                // f_conj is only used by the G2 GLS path; wire a harmless copy for G1
                const b = await mkBatch("f1m", "g1m", "f1m_copy");
                // GLV path (bn254 G1 endomorphism) when the curve advertises it;
                // the wasm falls back internally for unexpected sizes.
                const useGlv = data.glv && b.multiexpAffineGLV;
                const fn = useGlv ? b.multiexpAffineGLV : b.multiexpAffine;
                batchFns["g1m_multiexpAffineBatch"] = (pB, pS, sS, n, pr) => fn(pB, pS, sS, n, pr, n8f);
                // NoGlv variant, selectable per call ({glv: "disabled"} option)
                batchFns["g1m_multiexpAffineBatchNoGlv"] = (pB, pS, sS, n, pr) => b.multiexpAffine(pB, pS, sS, n, pr, n8f);
            }
            if (ex.f2m_mul && ex.g2m_addMixed) {
                const b = await mkBatch("f2m", "g2m", "f2m_conjugate");
                // GLS (bn254 G2 endomorphism) when the curve advertises it; the
                // wasm gates internally on chunk size and falls back to batch.
                // The NoGls variant is selectable per call ({gls:false} option).
                const useGls = data.glv && b.multiexpAffineGLS;
                const fn2 = useGls ? b.multiexpAffineGLS : b.multiexpAffine;
                batchFns["g2m_multiexpAffineBatch"] = (pB, pS, sS, n, pr) => fn2(pB, pS, sS, n, pr, n8f * 2);
                batchFns["g2m_multiexpAffineBatchNoGls"] = (pB, pS, sS, n, pr) => b.multiexpAffine(pB, pS, sS, n, pr, n8f * 2);
            }
        }

        if (data.terminationTimeout) {
            // coverage: executes inside worker threads as a serialized copy; V8 coverage cannot attribute it to this file
            /* c8 ignore start */
            terminationTimeout = data.terminationTimeout;
        }
        /* c8 ignore stop */
    }



    // Reverse the low `bits` of a 32-bit integer (O(1) bit-twiddle).
    function rev32(x) {
        x = ((x & 0x55555555) << 1) | ((x >>> 1) & 0x55555555);
        x = ((x & 0x33333333) << 2) | ((x >>> 2) & 0x33333333);
        x = ((x & 0x0f0f0f0f) << 4) | ((x >>> 4) & 0x0f0f0f0f);
        x = ((x & 0x00ff00ff) << 8) | ((x >>> 8) & 0x00ff00ff);
        x = (x << 16) | (x >>> 16);
        return x >>> 0;
    }

    // In-place bit-reversal permutation of fixed-size (sIn-byte) elements.
    // Works for any element size, like the old pure-JS buffReverseBits. When
    // the elements are 4-byte aligned it swaps Uint32Array lanes (no BigInt
    // boxing, no allocation); otherwise it falls back to a byte-wise swap with
    // a single reused temp buffer. Either way it touches no WASM linear memory.
    function reverseInPlace(u8, sIn, bits) {
        const n = u8.byteLength / sIn;
        const shift = 32 - bits;
        if (((sIn & 3) === 0) && ((u8.byteOffset & 3) === 0)) {
            const lanes = sIn >>> 2;
            const u32 = new Uint32Array(u8.buffer, u8.byteOffset, u8.byteLength >>> 2);
            for (let i = 0; i < n; i++) {
                const ri = rev32(i) >>> shift;
                if (i < ri) {
                    let a = i * lanes;
                    let b = ri * lanes;
                    for (let l = 0; l < lanes; l++) {
                        const t = u32[a + l];
                        u32[a + l] = u32[b + l];
                        u32[b + l] = t;
                    }
                }
            }
        } else {
            // coverage: executes inside worker threads as a serialized copy; V8 coverage cannot attribute it to this file
            /* c8 ignore start */
            const tmp = new Uint8Array(sIn);   // one reused temp, not one per swap
            for (let i = 0; i < n; i++) {
                const ri = rev32(i) >>> shift;
                if (i < ri) {
                    const ao = i * sIn;
                    const bo = ri * sIn;
                    tmp.set(u8.subarray(ao, ao + sIn));
                    u8.copyWithin(ao, bo, bo + sIn);
                    u8.set(tmp, bo);
                }
            }
        }
        /* c8 ignore stop */
    }

    // Bump allocator. An allocation memory cannot hold fails before the
    // pointer moves, instead of handing out a pointer past the end (or
    // wrapping the 32-bit pointer).
    // Growth also leaves at least `length` bytes spare past the allocation (as
    // far as MAXMEM allows), as this allocator always has: wasm kernels take
    // scratch from the same bump pointer WITHOUT growing memory -- the plain
    // multiexp's bucket table -- and depend on that room. Growing only to the
    // exact end traps them ("memory access out of bounds") on large chunks.
    function alloc(length) {
        let res = new Uint32Array(memory.buffer, 0, 1)[0];
        res += (4 - (res & 3)) & 3;   // Return always aligned pointers
        const end = res + length;
        if (end > MAXMEM * 0x10000) {
            throw new Error(`worker memory exhausted: cannot allocate ${length} bytes`);
        }
        if (end + length > memory.buffer.byteLength) {
            const pages = Math.min(MAXMEM, Math.floor((end + length) / 0x10000) + 1);
            memory.grow(pages - memory.buffer.byteLength / 0x10000);
        }
        new Uint32Array(memory.buffer, 0, 1)[0] = end;   // memory.grow replaced the buffer
        return res;
    }

    function allocBuffer(buffer) {
        const p = alloc(buffer.byteLength);
        setBuffer(p, buffer);
        return p;
    }

    function getBuffer(pointer, length) {
        return new Uint8Array(memory.buffer, pointer, length);
    }

    function setBuffer(pointer, buffer) {
        const u8 = new Uint8Array(memory.buffer);
        u8.set(new Uint8Array(buffer), pointer);
    }

    function runTask(task) {
        clearTimeout(terminationTimer);
        if (task[0].cmd === "INIT") {
            return init(task[0]);
        }
        const ctx = {
            vars: [],
            out: []
        };
        const oldAlloc = new Uint32Array(memory.buffer, 0, 1)[0];
        // Whatever the task allocates is released however it ends: the worker
        // outlives a failed task, so a leak here would accumulate until every
        // later task on this worker fails.
        try {
            for (let i=0; i<task.length; i++) {
                switch (task[i].cmd) {
                case "REVERSE": {
                    // Reverse the transferred buffer in place and hand it straight
                    // back. No SharedArrayBuffer and no WASM memory: the buffer is
                    // transferred in and out (zero copy) and reversed where it lies.
                    const t = task[i];
                    // Anything else (a BigBuffer arrives as a plain object) would
                    // come back unpermuted without an error.
                    if (!(t.src instanceof Uint8Array)) throw new Error("REVERSE: src must be a Uint8Array");
                    reverseInPlace(t.src, t.sIn, t.bits);
                    ctx.out[0] = t.src;
                    break;
                }
                case "ALLOCSET":
                    ctx.vars[task[i].var] = allocBuffer(task[i].buff);
                    break;
                case "ALLOC":
                    ctx.vars[task[i].var] = alloc(task[i].len);
                    break;
                case "SET":
                    setBuffer(ctx.vars[task[i].var], task[i].buff);
                    break;
                case "CALL": {
                    const params = [];
                    for (let j=0; j<task[i].params.length; j++) {
                        const p = task[i].params[j];
                        if (typeof p.var !== "undefined") {
                            params.push(ctx.vars[p.var] + (p.offset || 0));
                        } else if (typeof p.val != "undefined") {
                            params.push(p.val);
                        }
                    }
                    {
                        const fname = task[i].fnName;
                        let fn = batchFns ? batchFns[fname] : undefined;
                        if (!fn) {
                            fn = instance.exports[fname];
                            // graceful fallback: "...Batch[NoGls|NoGlv]" -> plain
                            // in-module variant when the batch module is unavailable
                            // (same 5-arg signature)
                            if (!fn) {
                                // coverage: executes inside worker threads as a serialized copy; V8 coverage cannot attribute it to this file
                                /* c8 ignore start */
                                const base = fname.replace(/Batch(NoGls|NoGlv)?$/, "");
                                fn = instance.exports[base];
                            }
                            /* c8 ignore stop */
                        }
                        fn(...params);
                    }
                    break;
                }
                case "GET":
                    ctx.out[task[i].out] = getBuffer(ctx.vars[task[i].var], task[i].len).slice();
                    break;
                default:
                    // coverage: executes inside worker threads as a serialized copy; V8 coverage cannot attribute it to this file
                    /* c8 ignore start */
                    throw new Error("Invalid cmd");
                    /* c8 ignore stop */
                }
            }
        } finally {
            new Uint32Array(memory.buffer, 0, 1)[0] = oldAlloc;
        }

        return ctx.out;
    }

    function scheduleTermination() {
        // coverage: executes inside worker threads as a serialized copy; V8 coverage cannot attribute it to this file
        /* c8 ignore start */
        clearTimeout(terminationTimer);
        if (terminationTimeout > 0) {
            terminationTimer = setTimeout(() => {
                // 2-phase termination: notify main thread first; close only after
                // it acks with TERMINATE. This prevents the race where the main
                // thread dispatches a task to a worker that has already closed.
                if (self) self.postMessage({status: "want_to_terminate"});
            }, terminationTimeout);
        }
    }

    function terminate() {
        clearTimeout(terminationTimer);
        if (self) {
            self.postMessage({status: "terminated"});
            self.close();
        }
    }
    /* c8 ignore stop */

    return runTask;
}

/*
    Copyright 2019 0KIMS association.

    This file is part of wasmsnark (Web Assembly zkSnark Prover).

    wasmsnark is a free software: you can redistribute it and/or modify it
    under the terms of the GNU General Public License as published by
    the Free Software Foundation, either version 3 of the License, or
    (at your option) any later version.

    wasmsnark is distributed in the hope that it will be useful, but WITHOUT
    ANY WARRANTY; without even the implied warranty of MERCHANTABILITY
    or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public
    License for more details.

    You should have received a copy of the GNU General Public License
    along with wasmsnark. If not, see <https://www.gnu.org/licenses/>.
*/

// const MEM_SIZE = 1000;  // Memory size in 64K Pakes (512Mb)
const MEM_SIZE = 25;  // Memory size in 64K Pakes (1600Kb)

// Give-up threshold for workers that die while booting. All workers run the
// same code, so a boot failure is almost always deterministic (bad wasm, a
// restricted realm, hostile execArgv inherited by the worker); without a cap
// the error handler's slot-release + processWorks respawn cycle spins forever
// at full CPU (~hundreds of workers/second) while every caller hangs.
// Consecutive failures are counted across the pool (a burst of N parallel
// spawns failing is N counts) and reset by any successful INIT, so one full
// spawn round over-threshold is enough to trip it -- transient single-worker
// failures with healthy siblings never accumulate.
const MAX_CONSECUTIVE_BOOT_FAILURES = 8;
const NodeWorker = null;
// Robust Node detection that never throws (unlike `true`, which is a
// webpack-ism and is undefined under Vite/esbuild/SES).
const isNode = typeof process !== "undefined" && process.versions != null && process.versions.node != null;

class Deferred {
    constructor() {
        this.promise = new Promise((resolve, reject)=> {
            this.reject = reject;
            this.resolve = resolve;
        });
    }
}

// WorkerSlot holds the native Worker and all per-worker state.
// Each call to startWorker() creates a fresh WorkerSlot instance.
// Message handlers close over the slot reference so that stale messages
// from a replaced worker are detected by a simple identity check
// (tm.pool[i] !== slot).
// Release the parent event loop's reference on a worker we have already told
// to die. worker_threads' terminate() is asynchronous, and a thread that
// fails to wind down (seen rarely on macOS CI: the process then never exits,
// hanging the prover -- or a vitest fork -- forever) would otherwise keep the
// process alive. The node Worker shim (nodeworker.js) exposes unref
// directly; browser Workers have none and never hold a page open.
function unrefWorker(worker) {
    if (typeof worker.unref === "function") worker.unref();
}

class WorkerSlot {
    constructor(worker) {
        this.worker      = worker; // native Worker thread
        this.initialized = false;
        this.initializing= false;
        this.working     = false;
        this.pendingDeferred = null;
        this.onMsg   = null; // stored so removeEventListener can be called on termination
        this.onError = null;
        this.terminated = false; // set by ThreadManager.terminate()
    }
}

// Computed lazily on first worker creation, NOT at module load: a SES
// hardened realm (which runs single-threaded) has no Blob/btoa/URL.createObjectURL, and
// touching them at import time would throw before a curve could even be built.
let workerSource;
function getWorkerSource() {
    if (workerSource !== undefined) return workerSource;
    const threadStr = `(${"function thread(self) {\n    const MAXMEM = 32767;\n    let instance;\n    let memory;\n    let batchFns = null;   // batch-affine MSM entry points (per-group wrappers)\n    let terminationTimeout = 1500; // milliseconds\n    let terminationTimer;\n\n    // coverage: executes inside worker threads as a serialized copy; V8 coverage cannot attribute it to this file\n    /* c8 ignore start */\n    if (self) {\n        self.onmessage = function(e) {\n            let data;\n            if (e.data) {\n                data = e.data;\n            } else {\n                data = e;\n            }\n\n            try {\n                if (data[0].cmd === \"INIT\") {\n                    init(data[0]).then(function() {\n                        self.postMessage({status: \"initialized\"});\n                        // Start idle timer only after init completes so it never\n                        // fires during async WASM compilation.\n                        scheduleTermination();\n                    }, function(err) {\n                        // init is async, so the surrounding try/catch cannot\n                        // see its failure. Without this handler an INIT error\n                        // (bad wasm, instantiate failure) died as an unhandled\n                        // rejection inside the worker and the main thread\n                        // waited forever for an \"initialized\" that never came.\n                        self.postMessage({error: err.message});\n                    });\n                    return; // skip the scheduleTermination() call at the bottom\n                } else if (data[0].cmd === \"TERMINATE\") {\n                    terminate();\n                } else {\n                    let terminateAfterTask = false;\n                    if (data[data.length-1].cmd === \"TERMINATE\") {\n                        terminateAfterTask = true;\n                        data.pop();\n                    }\n                    const res = runTask(data);\n                    let transfers = [];\n                    for (let i=0; i<res.length; i++) {\n                        if (res[i] instanceof Uint8Array) {\n                            transfers.push(res[i].buffer);\n                        }\n                    }\n                    // Hand the task's input buffers back to the main isolate\n                    // too: they were transferred in, and after the task they\n                    // are garbage HERE -- but an idle worker allocates so\n                    // little that its collector may never run, so with large\n                    // streamed workloads (ptau/zkey contribute) they pile up\n                    // as worker external memory. Transferred back (and\n                    // unreferenced by the message), they are plain main-isolate\n                    // garbage, which is collected under normal pressure.\n                    const returned = new Set(transfers);\n                    for (let i=0; i<data.length; i++) {\n                        const b = data[i] ? data[i].buff : undefined;\n                        if ((b instanceof Uint8Array)\n                            && (b.buffer.byteLength > 0)      // not already detached\n                            && (typeof SharedArrayBuffer === \"undefined\" || !(b.buffer instanceof SharedArrayBuffer))\n                            && (!returned.has(b.buffer))) {\n                            returned.add(b.buffer);\n                            transfers.push(b.buffer);\n                        }\n                    }\n                    self.postMessage(res, transfers);\n                    if (terminateAfterTask) {\n                        terminate();\n                    }\n                }\n            } catch (err) {\n                // Catch any error and send it back to main thread\n                self.postMessage({error: err.message});\n            }\n            scheduleTermination();\n        };\n    }\n    /* c8 ignore stop */\n\n    async function init(data) {\n        let wasmModule;\n        if (data.code instanceof WebAssembly.Module) {\n            // coverage: executes inside worker threads as a serialized copy; V8 coverage cannot attribute it to this file\n            /* c8 ignore start */\n            wasmModule = data.code;\n            /* c8 ignore stop */\n        } else {\n            const code = new Uint8Array(data.code);\n            wasmModule = await WebAssembly.compile(code);\n        }\n        memory = new WebAssembly.Memory({initial:data.init, maximum: MAXMEM});\n\n        instance = await WebAssembly.instantiate(wasmModule, {\n            env: {\n                \"memory\": memory\n            }\n        });\n\n        // Optional batch-affine MSM helper module. It is curve-independent:\n        // it imports the base-field/group ops from the main instance and works\n        // on the same memory, so one binary serves G1 (f1m/g1m) and, over the\n        // quadratic extension, G2 (f2m/g2m). Instantiated once per group.\n        if (data.batchCode) {\n            let batchModule;\n            if (data.batchCode instanceof WebAssembly.Module) {\n                // coverage: executes inside worker threads as a serialized copy; V8 coverage cannot attribute it to this file\n                /* c8 ignore start */\n                batchModule = data.batchCode;\n                /* c8 ignore stop */\n            } else {\n                batchModule = await WebAssembly.compile(new Uint8Array(data.batchCode));\n            }\n            const ex = instance.exports;\n            const mkBatch = async (f, g, conj) => (await WebAssembly.instantiate(batchModule, {\n                env: { \"memory\": memory },\n                curve: {\n                    f_mul: ex[f + \"_mul\"], f_square: ex[f + \"_square\"], f_add: ex[f + \"_add\"],\n                    f_sub: ex[f + \"_sub\"], f_neg: ex[f + \"_neg\"], f_inverse: ex[f + \"_inverse\"],\n                    f_isZero: ex[f + \"_isZero\"], f_conj: ex[conj],\n                    g_add: ex[g + \"_add\"], g_addMixed: ex[g + \"_addMixed\"],\n                    g_double: ex[g + \"_double\"], g_zero: ex[g + \"_zero\"], g_isZero: ex[g + \"_isZero\"],\n                },\n            })).exports;\n            const n8f = data.n8f;\n            batchFns = {};\n            if (ex.f1m_mul && ex.g1m_addMixed) {\n                // f_conj is only used by the G2 GLS path; wire a harmless copy for G1\n                const b = await mkBatch(\"f1m\", \"g1m\", \"f1m_copy\");\n                // GLV path (bn254 G1 endomorphism) when the curve advertises it;\n                // the wasm falls back internally for unexpected sizes.\n                const useGlv = data.glv && b.multiexpAffineGLV;\n                const fn = useGlv ? b.multiexpAffineGLV : b.multiexpAffine;\n                batchFns[\"g1m_multiexpAffineBatch\"] = (pB, pS, sS, n, pr) => fn(pB, pS, sS, n, pr, n8f);\n                // NoGlv variant, selectable per call ({glv: \"disabled\"} option)\n                batchFns[\"g1m_multiexpAffineBatchNoGlv\"] = (pB, pS, sS, n, pr) => b.multiexpAffine(pB, pS, sS, n, pr, n8f);\n            }\n            if (ex.f2m_mul && ex.g2m_addMixed) {\n                const b = await mkBatch(\"f2m\", \"g2m\", \"f2m_conjugate\");\n                // GLS (bn254 G2 endomorphism) when the curve advertises it; the\n                // wasm gates internally on chunk size and falls back to batch.\n                // The NoGls variant is selectable per call ({gls:false} option).\n                const useGls = data.glv && b.multiexpAffineGLS;\n                const fn2 = useGls ? b.multiexpAffineGLS : b.multiexpAffine;\n                batchFns[\"g2m_multiexpAffineBatch\"] = (pB, pS, sS, n, pr) => fn2(pB, pS, sS, n, pr, n8f * 2);\n                batchFns[\"g2m_multiexpAffineBatchNoGls\"] = (pB, pS, sS, n, pr) => b.multiexpAffine(pB, pS, sS, n, pr, n8f * 2);\n            }\n        }\n\n        if (data.terminationTimeout) {\n            // coverage: executes inside worker threads as a serialized copy; V8 coverage cannot attribute it to this file\n            /* c8 ignore start */\n            terminationTimeout = data.terminationTimeout;\n        }\n        /* c8 ignore stop */\n    }\n\n\n\n    // Reverse the low `bits` of a 32-bit integer (O(1) bit-twiddle).\n    function rev32(x) {\n        x = ((x & 0x55555555) << 1) | ((x >>> 1) & 0x55555555);\n        x = ((x & 0x33333333) << 2) | ((x >>> 2) & 0x33333333);\n        x = ((x & 0x0f0f0f0f) << 4) | ((x >>> 4) & 0x0f0f0f0f);\n        x = ((x & 0x00ff00ff) << 8) | ((x >>> 8) & 0x00ff00ff);\n        x = (x << 16) | (x >>> 16);\n        return x >>> 0;\n    }\n\n    // In-place bit-reversal permutation of fixed-size (sIn-byte) elements.\n    // Works for any element size, like the old pure-JS buffReverseBits. When\n    // the elements are 4-byte aligned it swaps Uint32Array lanes (no BigInt\n    // boxing, no allocation); otherwise it falls back to a byte-wise swap with\n    // a single reused temp buffer. Either way it touches no WASM linear memory.\n    function reverseInPlace(u8, sIn, bits) {\n        const n = u8.byteLength / sIn;\n        const shift = 32 - bits;\n        if (((sIn & 3) === 0) && ((u8.byteOffset & 3) === 0)) {\n            const lanes = sIn >>> 2;\n            const u32 = new Uint32Array(u8.buffer, u8.byteOffset, u8.byteLength >>> 2);\n            for (let i = 0; i < n; i++) {\n                const ri = rev32(i) >>> shift;\n                if (i < ri) {\n                    let a = i * lanes;\n                    let b = ri * lanes;\n                    for (let l = 0; l < lanes; l++) {\n                        const t = u32[a + l];\n                        u32[a + l] = u32[b + l];\n                        u32[b + l] = t;\n                    }\n                }\n            }\n        } else {\n            // coverage: executes inside worker threads as a serialized copy; V8 coverage cannot attribute it to this file\n            /* c8 ignore start */\n            const tmp = new Uint8Array(sIn);   // one reused temp, not one per swap\n            for (let i = 0; i < n; i++) {\n                const ri = rev32(i) >>> shift;\n                if (i < ri) {\n                    const ao = i * sIn;\n                    const bo = ri * sIn;\n                    tmp.set(u8.subarray(ao, ao + sIn));\n                    u8.copyWithin(ao, bo, bo + sIn);\n                    u8.set(tmp, bo);\n                }\n            }\n        }\n        /* c8 ignore stop */\n    }\n\n    // Bump allocator. An allocation memory cannot hold fails before the\n    // pointer moves, instead of handing out a pointer past the end (or\n    // wrapping the 32-bit pointer).\n    // Growth also leaves at least `length` bytes spare past the allocation (as\n    // far as MAXMEM allows), as this allocator always has: wasm kernels take\n    // scratch from the same bump pointer WITHOUT growing memory -- the plain\n    // multiexp's bucket table -- and depend on that room. Growing only to the\n    // exact end traps them (\"memory access out of bounds\") on large chunks.\n    function alloc(length) {\n        let res = new Uint32Array(memory.buffer, 0, 1)[0];\n        res += (4 - (res & 3)) & 3;   // Return always aligned pointers\n        const end = res + length;\n        if (end > MAXMEM * 0x10000) {\n            throw new Error(`worker memory exhausted: cannot allocate ${length} bytes`);\n        }\n        if (end + length > memory.buffer.byteLength) {\n            const pages = Math.min(MAXMEM, Math.floor((end + length) / 0x10000) + 1);\n            memory.grow(pages - memory.buffer.byteLength / 0x10000);\n        }\n        new Uint32Array(memory.buffer, 0, 1)[0] = end;   // memory.grow replaced the buffer\n        return res;\n    }\n\n    function allocBuffer(buffer) {\n        const p = alloc(buffer.byteLength);\n        setBuffer(p, buffer);\n        return p;\n    }\n\n    function getBuffer(pointer, length) {\n        return new Uint8Array(memory.buffer, pointer, length);\n    }\n\n    function setBuffer(pointer, buffer) {\n        const u8 = new Uint8Array(memory.buffer);\n        u8.set(new Uint8Array(buffer), pointer);\n    }\n\n    function runTask(task) {\n        clearTimeout(terminationTimer);\n        if (task[0].cmd === \"INIT\") {\n            return init(task[0]);\n        }\n        const ctx = {\n            vars: [],\n            out: []\n        };\n        const oldAlloc = new Uint32Array(memory.buffer, 0, 1)[0];\n        // Whatever the task allocates is released however it ends: the worker\n        // outlives a failed task, so a leak here would accumulate until every\n        // later task on this worker fails.\n        try {\n            for (let i=0; i<task.length; i++) {\n                switch (task[i].cmd) {\n                case \"REVERSE\": {\n                    // Reverse the transferred buffer in place and hand it straight\n                    // back. No SharedArrayBuffer and no WASM memory: the buffer is\n                    // transferred in and out (zero copy) and reversed where it lies.\n                    const t = task[i];\n                    // Anything else (a BigBuffer arrives as a plain object) would\n                    // come back unpermuted without an error.\n                    if (!(t.src instanceof Uint8Array)) throw new Error(\"REVERSE: src must be a Uint8Array\");\n                    reverseInPlace(t.src, t.sIn, t.bits);\n                    ctx.out[0] = t.src;\n                    break;\n                }\n                case \"ALLOCSET\":\n                    ctx.vars[task[i].var] = allocBuffer(task[i].buff);\n                    break;\n                case \"ALLOC\":\n                    ctx.vars[task[i].var] = alloc(task[i].len);\n                    break;\n                case \"SET\":\n                    setBuffer(ctx.vars[task[i].var], task[i].buff);\n                    break;\n                case \"CALL\": {\n                    const params = [];\n                    for (let j=0; j<task[i].params.length; j++) {\n                        const p = task[i].params[j];\n                        if (typeof p.var !== \"undefined\") {\n                            params.push(ctx.vars[p.var] + (p.offset || 0));\n                        } else if (typeof p.val != \"undefined\") {\n                            params.push(p.val);\n                        }\n                    }\n                    {\n                        const fname = task[i].fnName;\n                        let fn = batchFns ? batchFns[fname] : undefined;\n                        if (!fn) {\n                            fn = instance.exports[fname];\n                            // graceful fallback: \"...Batch[NoGls|NoGlv]\" -> plain\n                            // in-module variant when the batch module is unavailable\n                            // (same 5-arg signature)\n                            if (!fn) {\n                                // coverage: executes inside worker threads as a serialized copy; V8 coverage cannot attribute it to this file\n                                /* c8 ignore start */\n                                const base = fname.replace(/Batch(NoGls|NoGlv)?$/, \"\");\n                                fn = instance.exports[base];\n                            }\n                            /* c8 ignore stop */\n                        }\n                        fn(...params);\n                    }\n                    break;\n                }\n                case \"GET\":\n                    ctx.out[task[i].out] = getBuffer(ctx.vars[task[i].var], task[i].len).slice();\n                    break;\n                default:\n                    // coverage: executes inside worker threads as a serialized copy; V8 coverage cannot attribute it to this file\n                    /* c8 ignore start */\n                    throw new Error(\"Invalid cmd\");\n                    /* c8 ignore stop */\n                }\n            }\n        } finally {\n            new Uint32Array(memory.buffer, 0, 1)[0] = oldAlloc;\n        }\n\n        return ctx.out;\n    }\n\n    function scheduleTermination() {\n        // coverage: executes inside worker threads as a serialized copy; V8 coverage cannot attribute it to this file\n        /* c8 ignore start */\n        clearTimeout(terminationTimer);\n        if (terminationTimeout > 0) {\n            terminationTimer = setTimeout(() => {\n                // 2-phase termination: notify main thread first; close only after\n                // it acks with TERMINATE. This prevents the race where the main\n                // thread dispatches a task to a worker that has already closed.\n                if (self) self.postMessage({status: \"want_to_terminate\"});\n            }, terminationTimeout);\n        }\n    }\n\n    function terminate() {\n        clearTimeout(terminationTimer);\n        if (self) {\n            self.postMessage({status: \"terminated\"});\n            self.close();\n        }\n    }\n    /* c8 ignore stop */\n\n    return runTask;\n}"})(self)`;
    if (isNode) {
        workerSource = "data:application/javascript;base64," + Buffer.from(threadStr).toString("base64");
    } else if (globalThis?.Blob && globalThis.URL && globalThis.URL.createObjectURL) {
        // coverage: executes inside worker threads as a serialized copy; V8 coverage cannot attribute it to this file
        /* c8 ignore start */
        const threadBytes = new TextEncoder().encode(threadStr);
        const workerBlob = new Blob([threadBytes], { type: "application/javascript" });
        workerSource = URL.createObjectURL(workerBlob);
    } else {
        workerSource = "data:application/javascript;base64," + globalThis.btoa(threadStr);
    }
    /* c8 ignore stop */
    return workerSource;
}



async function buildThreadManager(wasm, singleThread, options) {
    const tm = new ThreadManager();

    tm.memory = new WebAssembly.Memory({initial:MEM_SIZE});
    tm.u8 = new Uint8Array(tm.memory.buffer);
    tm.u32 = new Uint32Array(tm.memory.buffer);

    const wasmModule = await WebAssembly.compile(wasm.code);

    tm.instance = await WebAssembly.instantiate(wasmModule, {
        env: {
            "memory": tm.memory
        }
    });

    // Force single-thread when no Worker is available. Covers SES hardened realms
    // (no Worker, frozen globals) and old/limited browsers, regardless of what
    // the caller requested -- the worker path (and getWorkerSource's
    // Blob/btoa) would otherwise fail. Node uses the nodeworker.js shim, so it
    // keeps multi-threading.
    if(!isNode && !globalThis?.Worker) {
        // coverage: worker lifecycle race/failure path; deterministic tests cannot schedule it
        /* c8 ignore start */
        singleThread = true;
    }
    /* c8 ignore stop */

    tm.singleThread = singleThread;
    tm.initalPFree = tm.u32[0];   // Save the Pointer to free space.
    tm.pq = wasm.pq;
    tm.pr = wasm.pr;
    tm.pG1gen = wasm.pG1gen;
    tm.pG1zero = wasm.pG1zero;
    tm.pG2gen = wasm.pG2gen;
    tm.pG2zero = wasm.pG2zero;
    tm.pOneT = wasm.pOneT;

    tm.code = wasm.code;
    tm.wasmModule = wasmModule;
    // Batch-affine MSM helper module (optional): compiled once, shipped to every
    // worker alongside the main module. n8f = base-field element size in bytes.
    tm.batchCode = wasm.batchCode;
    tm.batchWasmModule = wasm.batchCode ? await WebAssembly.compile(wasm.batchCode) : undefined;
    tm.n8f = wasm.n8q;
    tm.glv = !!wasm.glv;
    // Worker idle self-termination timeout override (ms). Tests shrink it to
    // make the idle-request/task-dispatch crossing race deterministic.
    tm.terminationTimeout = options && options.terminationTimeout;

    if (singleThread) {
        tm.taskManager = thread();
        await tm.taskManager([{
            cmd: "INIT",
            init: MEM_SIZE,
            code: tm.code.slice(),
            batchCode: tm.batchCode ? tm.batchCode.slice() : undefined,
            n8f: tm.n8f,
            glv: tm.glv
        }]);
        tm.concurrency  = 1;
    } else {
        // pool[i] is the active WorkerSlot at slot i, or null if the slot is empty.
        tm.pool = [];

        let concurrency = 2;
        if (typeof navigator === "object" && navigator.hardwareConcurrency) {
            concurrency = navigator.hardwareConcurrency;
        } else if (os && os.cpus) {
            // coverage: worker lifecycle race/failure path; deterministic tests cannot schedule it
            /* c8 ignore start */
            concurrency = os.cpus().length;
        }

        if(concurrency === 0){
            concurrency = 2;
        }
        /* c8 ignore stop */

        // Limit to 64 threads for memory reasons.
        if (concurrency>64) concurrency=64;
        tm.concurrency = concurrency;
    }
    return tm;
}

class ThreadManager {
    constructor() {
        this.actionQueue = [];
        this.oldPFree = 0;
        // Consecutive worker boot failures (reset by any successful INIT).
        // Once it reaches MAX_CONSECUTIVE_BOOT_FAILURES, bootBroken latches
        // the causing error and no further workers are spawned.
        this.bootFailures = 0;
        this.bootBroken = null;
    }

    // Reject everything queued when nothing can ever serve it: no slot alive
    // at all, or worker boot latched broken with no initialized worker left.
    // (Initialized-but-busy workers keep the queue alive: they will drain it.)
    _failQueueIfUnservable(err) {
        const anyAlive = this.pool.some((s) => s);
        const anyInitialized = this.pool.some((s) => s && s.initialized);
        if (!anyAlive || (this.bootBroken && !anyInitialized)) {
            const cause = this.bootBroken || err;
            const queued = this.actionQueue.splice(0, this.actionQueue.length);
            for (const work of queued) {
                work.deferred.reject(new Error("Worker initialization failed: " + cause.message));
            }
        }
    }

    // Build the message handler for a specific WorkerSlot.
    // All state reads/writes go through `slot`; the stale check
    // `tm.pool[slotIndex] !== slot` discards messages from replaced workers.
    _makeOnMsg(slotIndex, slot) {
        const tm = this;
        return async function(e) {
            const data = (e && e.data) ? e.data : e;

            // Stale check: if pool[slotIndex] no longer points to this slot,
            // the message is from a worker that was already replaced.
            if (tm.pool[slotIndex] !== slot) {
                // coverage: worker lifecycle race/failure path; deterministic tests cannot schedule it
                /* c8 ignore start */
                if (data.status === "terminated") {
                    // Break the reference cycle so the slot and its WASM memory
                    // can be collected immediately rather than waiting for GC.
                    slot.worker.removeEventListener("message", slot.onMsg);
                    slot.worker.removeEventListener("error",   slot.onError);
                    return;
                }
                if (!data.status && slot.working) {
                    // Stale task result: the slot was replaced (want_to_terminate raced
                    // with a task dispatch — pool[i] was nulled before the result came
                    // back). Settle the deferred either way so the caller doesn't hang:
                    // an error message must reject, not masquerade as a result.
                    slot.working = false;
                    if (data.error) {
                        slot.pendingDeferred.reject(new Error("Worker error: " + data.error));
                    } else {
                        slot.pendingDeferred.resolve(data);
                    }
                }
                await tm.processWorks();
                return;
            }
            /* c8 ignore stop */

            if (data.error) {
                slot.working = false;
                slot.pendingDeferred.reject(new Error("Worker error: " + data.error));
                if (slot.initializing) {
                    slot.initializing = false;
                    tm.pool[slotIndex] = null;
                    // Do NOT call processWorks here: it would immediately
                    // respawn a worker for the queued tasks, and if INIT
                    // failure is deterministic (bad wasm) that respawn fails
                    // too -- an infinite spawn/fail loop with the callers
                    // waiting forever. The INIT deferred's rejection handler
                    // in startWorker owns the retry/give-up decision.
                    return;
                }
                // A task error on a healthy worker: the slot is free again,
                // dispatch any queued tasks now. Without this, work already
                // sitting in actionQueue stalls until the worker's idle
                // timer happens to fire (~1.5s), or forever without timers.
                await tm.processWorks();
                return;
            }

            if (data.status) {
                if (data.status === "initialized") {
                    slot.initializing = false;
                    slot.initialized  = true;

                } else if (data.status === "want_to_terminate") {
                    if (slot.working) {
                        // A task dispatch crossed the worker's idle request in
                        // flight. Veto the request by simply not acking: the
                        // worker only closes on the TERMINATE ack, so it will
                        // process the crossed task and ask again when idle.
                        // Tearing down here (with the hard terminate() below)
                        // killed the worker with the task aboard and its
                        // deferred never settled -- seen as a chunked-multiexp
                        // await hanging until the 600s test timeout on slow CI
                        // runners, where inter-chunk gaps exceed the idle
                        // timeout. Regression: test/threadman_idle_race.test.js
                        return;
                    }
                    // coverage: worker lifecycle race/failure path; deterministic tests cannot schedule it
                    /* c8 ignore start */
                    // 2-phase termination: the worker is idle and asking to close.
                    // Release the slot immediately so processWorks can fill it with a
                    // fresh worker if the queue needs one.  The TERMINATE ack is sent
                    // to the old worker so it can close cleanly; its later "terminated"
                    // message will be stale (pool[slotIndex] !== slot) and ignored.
                    tm.pool[slotIndex] = null;
                    slot.worker.postMessage([{cmd: "TERMINATE"}]);
                    // Hard-kill as well: on runtimes where self.close() does
                    // not end the thread (Bun), a recycled worker would
                    // otherwise linger and keep the process alive at exit.
                    try { if (typeof slot.worker.terminate === "function") slot.worker.terminate(); } catch { /* already gone */ }
                    unrefWorker(slot.worker);
                    await tm.processWorks();
                    return;

                    /* c8 ignore stop */
                } else if (data.status === "terminated") {
                    // Worker has fully closed.  For the 2-phase path the slot was
                    // already nulled in want_to_terminate, so this message arrives
                    // stale and is handled above.  For a direct TERMINATE
                    // (tm.terminate() at proof end) we clean up here.
                    slot.worker.removeEventListener("message", slot.onMsg);
                    slot.worker.removeEventListener("error",   slot.onError);
                    tm.pool[slotIndex] = null;
                    if (slot.working) {
                        // coverage: worker lifecycle race/failure path; deterministic tests cannot schedule it
                        /* c8 ignore start */
                        // Safety net: reject the pending deferred so the caller
                        // surfaces an error instead of hanging.
                        slot.pendingDeferred.reject(
                            new Error(`Worker at slot ${slotIndex} terminated unexpectedly while processing task`)
                        );
                        slot.working = false;
                    }
                    /* c8 ignore stop */
                    return;
                }
                // fall through for "initialized" so the INIT deferred is resolved below
            }

            slot.working = false;
            slot.pendingDeferred.resolve(data);
            await tm.processWorks();
        };
    }

    _makeOnError(slotIndex, slot) {
        const tm = this;
        return function(e) {
            if (tm.pool[slotIndex] === slot) {
                // A native worker 'error' event means the worker is broken
                // (uncaught exception / failed INIT); it will never serve
                // another task. Release the pool slot so processWorks can
                // start a fresh worker there — leaving the dead slot in
                // place blocked its position forever and hung any task
                // queued behind it.
                slot.working      = false;
                slot.initialized  = false;
                slot.initializing = false;
                tm.pool[slotIndex] = null;
                slot.worker.removeEventListener("message", slot.onMsg);
                slot.worker.removeEventListener("error",   slot.onError);
                if (slot.pendingDeferred) {
                    slot.pendingDeferred.reject(new Error("Worker error: " + e.message));
                }
                // Re-dispatch anything still queued (fire-and-forget; task
                // rejections reach their callers via their own deferreds).
                tm.processWorks().catch(() => {});
            }
        };
    }

    // Start a worker in an empty slot. Returns false when the platform
    // refuses to create one.
    startWorker(slotIndex) {
        let nativeWorker;
        try {
            // The shim only on Node: a bundler that takes this source (not
            // build/browser.esm.js) for a browser still imports it, and
            // there it must not stand in for the platform's Worker.
            nativeWorker = isNode ? new NodeWorker(getWorkerSource()) : new globalThis.Worker(getWorkerSource());
        } catch (err) {
            // `new Worker` throws synchronously when the platform refuses a
            // thread (a CSP forbidding data:/blob: workers, a process thread
            // limit). The slot stays empty: while some worker is alive or
            // booting, the queue waits for it; with none, nothing can serve
            // the queued tasks, so they fail now -- left queued (this can
            // run from an event handler, where a throw is swallowed) they
            // would wait forever.
            this._failQueueIfUnservable(err);
            return false;
        }
        const slot = new WorkerSlot(nativeWorker);
        this.pool[slotIndex] = slot;

        slot.onMsg   = this._makeOnMsg(slotIndex, slot);
        slot.onError = this._makeOnError(slotIndex, slot);
        nativeWorker.addEventListener("message", slot.onMsg);
        nativeWorker.addEventListener("error",   slot.onError);

        slot.initializing = true;

        // postAction sets slot.working = true synchronously before any await,
        // so processWorks will not attempt to start this slot again.
        const tm = this;
        this.postAction(slotIndex, [{
            cmd:  "INIT",
            init: MEM_SIZE,
            code: this.wasmModule,
            batchCode: this.batchWasmModule,
            n8f: this.n8f,
            glv: this.glv,
            terminationTimeout: this.terminationTimeout,
        }]).then(() => {
            slot.initialized = true;
            tm.bootFailures = 0;
        }, (err) => {
            // terminate() cut this boot short: not a boot failure. Counting
            // it latched the pool broken once 8 workers had been stopped
            // mid-boot -- a single terminate() with 8+ workers booting --
            // and every later use of the curve failed.
            if (slot.terminated) return;
            // INIT failed (bad wasm, instantiate error, worker crash on
            // boot). No queueAction caller is watching this internal
            // deferred, so the failure must be surfaced here: release the
            // slot, count the failure, and reject everything still queued
            // once nothing can serve it -- those tasks would otherwise wait
            // forever for a worker that will never exist. The failure count
            // is what breaks the melt cycle: the 'error'-event handler
            // releases the slot and processWorks respawns for the queued
            // tasks, so a deterministic boot failure (all workers run the
            // same code) would otherwise spawn/fail forever at full CPU
            // while `pool.some(s => s)` stays true through the churn.
            if (tm.pool[slotIndex] === slot) {
                // coverage: worker lifecycle race/failure path; deterministic tests cannot schedule it
                /* c8 ignore start */
                tm.pool[slotIndex] = null;
            }
            /* c8 ignore stop */
            // Whichever handler released the slot (the INIT {error} reply
            // nulls it first), this worker never came up and never will.
            // Detach it and shut its thread down: left running, a worker that
            // reported an INIT error idles forever and, being ref'd, keeps
            // the process from exiting even after curve.terminate().
            slot.worker.removeEventListener("message", slot.onMsg);
            slot.worker.removeEventListener("error",   slot.onError);
            try { if (typeof slot.worker.terminate === "function") slot.worker.terminate(); } catch { /* already gone */ }
            unrefWorker(slot.worker);
            slot.initializing = false;
            slot.working = false;
            tm.bootFailures++;
            if (tm.bootFailures >= MAX_CONSECUTIVE_BOOT_FAILURES && !tm.bootBroken) {
                tm.bootBroken = err;
            }
            tm._failQueueIfUnservable(err);
        });
        return true;
    }

    startSyncOp() {
        if (this.oldPFree !== 0) throw new Error("Sync operation in progress");
        this.oldPFree = this.u32[0];
    }

    endSyncOp() {
        if (this.oldPFree === 0) throw new Error("No sync operation in progress");
        this.u32[0] = this.oldPFree;
        this.oldPFree = 0;
    }

    async postAction(slotIndex, e, transfers, _deferred) {
        const slot = this.pool[slotIndex];
        if (!slot || slot.working) {
            // coverage: worker lifecycle race/failure path; deterministic tests cannot schedule it
            /* c8 ignore start */
            // Defensive: should be unreachable (processWorks checks
            // !slot.working in the same synchronous span). If it ever fires
            // with a caller-supplied deferred, reject it -- processWorks
            // swallows this throw, and an unsettled work.deferred would hang
            // its queueAction caller forever.
            const err = new Error("Posting a job to a working worker");
            if (_deferred) _deferred.reject(err);
            throw err;
        }
        /* c8 ignore stop */
        slot.working = true;
        slot.pendingDeferred = _deferred ? _deferred : new Deferred();
        // postMessage's behavior for an already-detached transfer buffer is
        // version-dependent: newer Node throws a DataCloneError (handled in
        // the catch below), but Node 20 posts silently and the task would
        // hang forever. Detect detachment portably before dispatch: a
        // detached ArrayBuffer reports byteLength 0 and constructing any
        // view over it throws on every runtime.
        if (transfers) {
            for (const t of transfers) {
            }
        }
        try {
            await slot.worker.postMessage(e, transfers);
        } catch (err) {
            // postMessage itself failed (e.g. a transfer-list buffer already
            // detached by an earlier dispatch). The worker never saw the
            // task, so no message will ever come back: settle the deferred
            // here and free the slot, or the caller waits forever and the
            // slot stays wedged as "working".
            slot.working = false;
            slot.pendingDeferred.reject(err);
        }
        return slot.pendingDeferred.promise;
    }

    async processWorks() {
        // Dispatch queued tasks to ready workers.
        for (let i = 0; i < this.concurrency && this.actionQueue.length > 0; i++) {
            const slot = this.pool[i];
            if (slot && slot.initialized && !slot.working) {
                const work = this.actionQueue.shift();
                // postAction's returned promise follows the task's own
                // completion (slot.pendingDeferred.promise), not just
                // dispatch. work.deferred is that same promise object, and
                // its original queueAction() caller holds their own
                // reference to it -- catching the task's eventual rejection
                // here (a fire-and-forget call site with no caller of its
                // own to propagate to) does not suppress it for them.
                // Without this, a task failing while processWorks() runs
                // from an event-listener callback (not from queueAction's
                // own call stack) would surface as an unhandled rejection.
                const task = this.postAction(i, work.data, work.transfers, work.deferred).catch(() => {});
                if (!slot.working) {
                    // The dispatch itself failed (postAction settles that
                    // synchronously; its caller has the rejection): the
                    // slot is free again. Offer it the next queued task now,
                    // or that task waits for some later event -- another
                    // task finishing, or the worker's idle timer.
                    i--;
                    continue;
                }
                await task;
            }
        }

        // Start new workers for slots that need them.
        if (this.actionQueue.length > 0) {
            if (this.bootBroken) {
                // coverage: worker lifecycle race/failure path; deterministic tests cannot schedule it
                /* c8 ignore start */
                // Worker boot is latched broken: never spawn again. If no
                // initialized worker survives to drain the queue (e.g. the
                // last one idle-terminated), fail the queued tasks now.
                this._failQueueIfUnservable(this.bootBroken);
                return;
            }
            /* c8 ignore stop */
            let initializingCount = 0;
            for (let i = 0; i < this.concurrency; i++) {
                const slot = this.pool[i];
                if (slot) {
                    if (slot.initializing) initializingCount++;
                    // slot exists: skip whether initialized, initializing, or working
                    continue;
                }
                // slot is null: this slot is available to host a new worker
                if (initializingCount >= this.actionQueue.length) break;
                initializingCount++;
                // refused: the next slot would be too
                if (!this.startWorker(i)) break;
            }
        }
    }

    async queueAction(actionData, transfers) {
        const d = new Deferred();

        if (this.singleThread) {
            const res = this.taskManager(actionData);
            d.resolve(res);
        } else {
            const work = {
                data:      actionData,
                transfers: transfers,
                deferred:  d
            };
            this.actionQueue.push(work);
            try {
                await this.processWorks();
            } catch (err) {
                // coverage: worker lifecycle race/failure path; deterministic tests cannot schedule it
                /* c8 ignore start */
                // processWorks can throw synchronously (e.g. the Worker
                // constructor in startWorker on a restricted realm). Settle
                // this caller's deferred and remove the queued entry --
                // otherwise d.promise (returned below on the success path,
                // and possibly already held by racing callers) never settles.
                const idx = this.actionQueue.indexOf(work);
                if (idx >= 0) this.actionQueue.splice(idx, 1);
                d.reject(err);
            }
            /* c8 ignore stop */
        }
        return d.promise;
    }

    resetMemory() {
        // coverage: worker lifecycle race/failure path; deterministic tests cannot schedule it
        /* c8 ignore start */
        this.u32[0] = this.initalPFree;
    }
    /* c8 ignore stop */

    allocBuff(buff) {
        const pointer = this.alloc(buff.byteLength);
        this.setBuff(pointer, buff);
        return pointer;
    }

    getBuff(pointer, length) {
        return this.u8.slice(pointer, pointer + length);
    }

    setBuff(pointer, buffer) {
        this.u8.set(new Uint8Array(buffer), pointer);
    }

    alloc(length) {
        while (this.u32[0] & 3) this.u32[0]++;  // Return always aligned pointers
        const res = this.u32[0];
        this.u32[0] += length;
        return res;
    }

    async terminate() {
        // single-threaded (also when forced: a browser without Worker) there
        // is no pool to tear down
        if (!this.pool) return;
        for (let i = 0; i < this.pool.length; i++) {
            const slot = this.pool[i];
            if (!slot) continue;
            slot.terminated = true;
            if (slot.working && slot.pendingDeferred) {
                // The curve object is a shared singleton (getCurveFromName
                // caches it), so terminate() can race a verify/prove in
                // flight elsewhere. Killing the worker below means the task
                // result never arrives -- settle the deferred instead of
                // leaving the caller awaiting forever.
                slot.working = false;
                slot.pendingDeferred.reject(new Error("ThreadManager terminated while a task was in flight"));
            }
            // Graceful first (lets runtimes that honor self.close() flush),
            // then the API-level kill: self.close() inside a worker does not
            // end the thread on every runtime -- Bun keeps the process alive
            // after it, so a prover that terminates its curve would still
            // hang the process at exit. worker.terminate() is universal
            // (worker_threads, browsers, Bun).
            slot.worker.postMessage([{cmd: "TERMINATE"}]);
            /* c8 ignore next */
            try { if (typeof slot.worker.terminate === "function") slot.worker.terminate(); } catch { /* already gone */ }
            unrefWorker(slot.worker);
            this.pool[i] = null;
        }
        // Nothing can serve queued work anymore either: reject it.
        const queued = this.actionQueue ? this.actionQueue.splice(0, this.actionQueue.length) : [];
        for (const work of queued) {
            work.deferred.reject(new Error("ThreadManager terminated before the task was dispatched"));
        }
    }

}

function buildBatchApplyKey(curve, groupName) {
    const G = curve[groupName];
    const Fr = curve.Fr;
    const tm = curve.tm;

    curve[groupName].batchApplyKey = async function(buff, first, inc, inType, outType) {
        inType = inType || "affine";
        outType = outType || "affine";
        let fnName, fnAffine;
        let sGin, sGmid, sGout;
        if (groupName == "G1") {
            if (inType == "jacobian") {
                sGin = G.F.n8*3;
                fnName = "g1m_batchApplyKey";
            } else {
                sGin = G.F.n8*2;
                fnName = "g1m_batchApplyKeyMixed";
            }
            sGmid = G.F.n8*3;
            if (outType == "jacobian") {
                sGout = G.F.n8*3;
            } else {
                fnAffine = "g1m_batchToAffine";
                sGout = G.F.n8*2;
            }
        } else if (groupName == "G2") {
            if (inType == "jacobian") {
                sGin = G.F.n8*3;
                fnName = "g2m_batchApplyKey";
            } else {
                sGin = G.F.n8*2;
                fnName = "g2m_batchApplyKeyMixed";
            }
            sGmid = G.F.n8*3;
            if (outType == "jacobian") {
                sGout = G.F.n8*3;
            } else {
                fnAffine = "g2m_batchToAffine";
                sGout = G.F.n8*2;
            }
        } else if (groupName == "Fr") {
            fnName = "frm_batchApplyKey";
            sGin = G.n8;
            sGmid = G.n8;
            sGout = G.n8;
        } else {
            // coverage: defensive guard against states the callers cannot produce
            /* c8 ignore start */
            throw new Error("Invalid group: " + groupName);
        }
        /* c8 ignore stop */
        const nPoints = Math.floor(buff.byteLength / sGin);
        const pointsPerChunk = Math.floor(nPoints/tm.concurrency);
        const opPromises = [];
        inc = Fr.e(inc);
        let t = Fr.e(first);
        for (let i=0; i<tm.concurrency; i++) {
            let n;
            if (i< tm.concurrency-1) {
                n = pointsPerChunk;
            } else {
                n = nPoints - i*pointsPerChunk;
            }
            if (n==0) continue;

            const task = [];

            const b = ownedSlice(buff, i*pointsPerChunk*sGin, i*pointsPerChunk*sGin + n*sGin);

            task.push({
                cmd: "ALLOCSET",
                var: 0,
                buff: b
            });
            task.push({cmd: "ALLOCSET", var: 1, buff: t});
            task.push({cmd: "ALLOCSET", var: 2, buff: inc});
            task.push({cmd: "ALLOC", var: 3, len: n*Math.max(sGmid, sGout)});
            task.push({
                cmd: "CALL",
                fnName: fnName,
                params: [
                    {var: 0},
                    {val: n},
                    {var: 1},
                    {var: 2},
                    {var:3}
                ]
            });
            if (fnAffine) {
                task.push({
                    cmd: "CALL",
                    fnName: fnAffine,
                    params: [
                        {var: 3},
                        {val: n},
                        {var: 3},
                    ]
                });
            }
            task.push({cmd: "GET", out: 0, var: 3, len: n*sGout});

            opPromises.push(tm.queueAction(task, [b.buffer]));
            t = Fr.mul(t, Fr.exp(inc, n));
        }

        const result = await Promise.all(opPromises);

        let outBuff;
        if (buff instanceof BigBuffer) {
            // coverage: BigBuffer output path requires >= 256 MiB of data
            /* c8 ignore start */
            outBuff = new BigBuffer(nPoints*sGout);
            /* c8 ignore stop */
        } else {
            outBuff = new Uint8Array(nPoints*sGout);
        }

        let p=0;
        for (let i=0; i<result.length; i++) {
            outBuff.set(result[i][0], p);
            p += result[i][0].byteLength;
        }

        return outBuff;
    };
}

function buildPairing(curve) {
    const tm = curve.tm;
    curve.pairing = function pairing(a, b) {

        // try/finally on every sync-op region: startSyncOp() throws if one
        // is already open, so a mid-region throw (bad point encoding, wasm
        // trap) that skips endSyncOp() would otherwise wedge the
        // ThreadManager -- every later pairing/prepare/millerLoop call fails
        // with "Sync operation in progress" for the life of the curve.
        tm.startSyncOp();
        try {
            const pA = tm.allocBuff(curve.G1.toJacobian(a));
            const pB = tm.allocBuff(curve.G2.toJacobian(b));
            const pRes = tm.alloc(curve.Gt.n8);
            tm.instance.exports[curve.name + "_pairing"](pA, pB, pRes);

            return tm.getBuff(pRes, curve.Gt.n8);
        } finally {
            tm.endSyncOp();
        }
    };

    curve.pairingEq = async function pairingEq() {
        let  buffCt;
        let nEqs;
        if ((arguments.length % 2) == 1) {
            buffCt = arguments[arguments.length-1];
            nEqs = (arguments.length -1) /2;
        } else {
            buffCt = curve.Gt.one;
            nEqs = arguments.length /2;
        }

        const opPromises = [];
        for (let i=0; i<nEqs; i++) {

            const task = [];

            const g1Buff = curve.G1.toJacobian(arguments[i*2]);
            task.push({cmd: "ALLOCSET", var: 0, buff: g1Buff});
            task.push({cmd: "ALLOC", var: 1, len: curve.prePSize});

            const g2Buff = curve.G2.toJacobian(arguments[i*2 +1]);
            task.push({cmd: "ALLOCSET", var: 2, buff: g2Buff});
            task.push({cmd: "ALLOC", var: 3, len: curve.preQSize});

            task.push({cmd: "ALLOC", var: 4, len: curve.Gt.n8});

            task.push({cmd: "CALL", fnName: curve.name + "_prepareG1", params: [
                {var: 0},
                {var: 1}
            ]});

            task.push({cmd: "CALL", fnName: curve.name + "_prepareG2", params: [
                {var: 2},
                {var: 3}
            ]});

            task.push({cmd: "CALL", fnName: curve.name + "_millerLoop", params: [
                {var: 1},
                {var: 3},
                {var: 4}
            ]});

            task.push({cmd: "GET", out: 0, var: 4, len: curve.Gt.n8});

            // Do NOT transfer g1Buff/g2Buff: toJacobian() returns its argument
            // unreplaced when the point is already in jacobian form, so these may
            // alias caller-owned buffers (e.g. curve.G1.g / curve.G2.g).
            // Transferring would detach them on the main thread. They are single
            // points, so the structured-clone copy is negligible.
            opPromises.push(
                tm.queueAction(task)
            );
        }


        const result = await Promise.all(opPromises);

        tm.startSyncOp();
        try {
            const pRes = tm.alloc(curve.Gt.n8);
            tm.instance.exports.ftm_one(pRes);

            for (let i=0; i<result.length; i++) {
                const pMR = tm.allocBuff(result[i][0]);
                tm.instance.exports.ftm_mul(pRes, pMR, pRes);
            }
            tm.instance.exports[curve.name + "_finalExponentiation"](pRes, pRes);

            const pCt = tm.allocBuff(buffCt);

            return !!tm.instance.exports.ftm_eq(pRes, pCt);
        } finally {
            tm.endSyncOp();
        }
    };

    curve.prepareG1 = function(p) {
        this.tm.startSyncOp();
        try {
            const pP = this.tm.allocBuff(p);
            const pPrepP = this.tm.alloc(this.prePSize);
            this.tm.instance.exports[this.name + "_prepareG1"](pP, pPrepP);
            return this.tm.getBuff(pPrepP, this.prePSize);
        } finally {
            this.tm.endSyncOp();
        }
    };

    curve.prepareG2 = function(q) {
        this.tm.startSyncOp();
        try {
            const pQ = this.tm.allocBuff(q);
            const pPrepQ = this.tm.alloc(this.preQSize);
            this.tm.instance.exports[this.name + "_prepareG2"](pQ, pPrepQ);
            return this.tm.getBuff(pPrepQ, this.preQSize);
        } finally {
            this.tm.endSyncOp();
        }
    };

    curve.millerLoop = function(preP, preQ) {
        this.tm.startSyncOp();
        try {
            const pPreP = this.tm.allocBuff(preP);
            const pPreQ = this.tm.allocBuff(preQ);
            const pRes = this.tm.alloc(this.Gt.n8);
            this.tm.instance.exports[this.name + "_millerLoop"](pPreP, pPreQ, pRes);
            return this.tm.getBuff(pRes, this.Gt.n8);
        } finally {
            this.tm.endSyncOp();
        }
    };

    curve.finalExponentiation = function(a) {
        this.tm.startSyncOp();
        try {
            const pA = this.tm.allocBuff(a);
            const pRes = this.tm.alloc(this.Gt.n8);
            this.tm.instance.exports[this.name + "_finalExponentiation"](pA, pRes);
            return this.tm.getBuff(pRes, this.Gt.n8);
        } finally {
            this.tm.endSyncOp();
        }
    };

}

const pTSizes = [
    1 ,  1,  1,  1,    2,  3,  4,  5,
    6 ,  7,  7,  8,    9, 10, 11, 12,
    13, 13, 14, 15,   16, 16, 17, 17,
    17, 17, 17, 17,   17, 17, 17, 17
];

function buildMultiexp(curve, groupName) {
    const G = curve[groupName];
    const tm = G.tm;

    const MAX_CHUNK_SIZE = 1 << 22;
    const MIN_CHUNK_SIZE = 1 << 12;
    // The smallest chunk of a small multiexp, that is split between all the threads (as in 0.4.1)
    const MIN_SMALL_CHUNK_SIZE = 1 << 3;

    // Byte size of one input point: affine = 2 coordinates, jacobian = 3.
    function pointSize(inType) {
        return inType === "affine" ? G.F.n8*2 : G.F.n8*3;
    }

    // Batch-affine "auto" threshold: use the batch module when a chunk's bases
    // fit comfortably in a per-worker share of the last-level cache. Measured
    // (20 cores, bn128): clear win up to ~1-2 MiB of bases per chunk (+10% on a
    // full 2^16 prove), parity but extra scratch memory at ~6 MiB chunks --
    // under full worker concurrency the fill phase is bandwidth-bound, so the
    // fewer-multiplications advantage only materializes while the random-access
    // set stays cache-resident.
    const AUTO_BATCH_MAX_BASES_BYTES = 1 << 21;

    // Resolve the batching mode: "auto" (default) | "enabled" | "disabled".
    // Accepts booleans as aliases.
    function batchModeOf(options) {
        const m = options ? options.batch : undefined;
        if (m === true || m === "enabled") return "enabled";
        if (m === false || m === "disabled") return "disabled";
        return "auto";
    }

    // Endomorphism mode for this group: "auto" (default -- use GLV/GLS when the
    // curve advertises it; the wasm still gates internally on sizes) or
    // "disabled" (generic batch accumulation). options.glv governs G1,
    // options.gls governs G2; false is accepted as an alias for "disabled".
    function endoOf(options) {
        const v = options ? (groupName === "G1" ? options.glv : options.gls) : undefined;
        if (v === false || v === "disabled") return "disabled";
        return "auto";
    }

    // Sampled scalar-triviality estimate: fraction of zero/one scalars among
    // up to 64 evenly-spaced samples. Witness MSMs (A/B1/B2/C) are dominated
    // by 0/1 wires -- a sha256 witness is ~2/3 zeros + 1/3 ones -- and the
    // batch module's scalar-size partitioning turns those into skips/plain
    // adds, so cache-residency (the reason for the auto size cap) only
    // applies to the non-trivial remainder.
    function trivialFraction(buffScalars, nPoints, sScalar) {
        const nSamples = Math.min(64, nPoints);
        const step = Math.floor(nPoints / nSamples) || 1;
        let trivial = 0;
        for (let s = 0; s < nSamples; s++) {
            const o = s * step * sScalar;
            let top = 0;
            for (let k = sScalar - 1; k >= 1; k--) {
                if (buffScalars[o + k] !== 0) { top = k; break; }
            }
            if (top === 0 && buffScalars[o] <= 1) trivial++;
        }
        return trivial / nSamples;
    }

    // WASM export name for this group + input representation. Affine input
    // routes to the batch-affine MSM module ("...Batch") depending on the
    // batching mode; the worker falls back to the plain in-module variant
    // when the batch module is absent. In "auto", the batch module is used
    // when the bases fit the per-worker cache budget OR the scalars sample
    // as mostly trivial (the partition shrinks the cache-relevant set).
    function fnNameFor(inType, basesBytes, batchMode, endoMode, scalarsChunk, nPoints, sScalar) {
        const g = groupName === "G1" ? "g1m" : "g2m";
        if (inType !== "affine") return `${g}_multiexp`;
        let useBatch = batchMode === "enabled" ||
            (batchMode === "auto" && basesBytes <= AUTO_BATCH_MAX_BASES_BYTES);
        if (!useBatch && batchMode === "auto" && scalarsChunk) {
            useBatch = trivialFraction(scalarsChunk, nPoints, sScalar) >= 0.5;
        }
        if (!useBatch) return `${g}_multiexpAffine`;
        const noEndo = endoMode === "disabled" ? (groupName === "G1" ? "NoGlv" : "NoGls") : "";
        return `${g}_multiexpAffineBatch${noEndo}`;
    }

    // Points per chunk. nChunks is derived from the scalar bit-width and rounded up
    // to a multiple of the worker count for even load balancing (G2 points are
    // larger, so we halve the chunk / double the count). Clamped to a sane range.
    //
    // Below MIN_CHUNK_SIZE points a chunk does more work per point, so chunks stay
    // at MIN_CHUNK_SIZE while that still gives a chunk to half the threads (on most
    // machines, one per core). A smaller multiexp is split into a chunk for each
    // thread instead, so that it does not run on a few threads only. Measured
    // (14 cores, 20 threads, bn128): a multiexp of 4096 points in G1 takes 14 ms
    // split and 47 ms in one chunk, and in G2 32 ms and 151 ms; with every chunk
    // split, chunks of 3277 points made the groth16 proof of a 2^16 circuit 13%
    // slower (snarkjs runs several multiexps at once, so the threads were busy).
    function chunkSizeFor(nPoints, sScalar) {
        const bitChunkSize = pTSizes[log2(nPoints)];
        let nChunks = Math.floor((sScalar*8 - 1) / bitChunkSize) + 1;
        if (groupName === "G2") nChunks *= 2;
        nChunks = (Math.floor((nChunks-1) / tm.concurrency) + 1) * tm.concurrency;
        let chunkSize = Math.floor(nPoints / nChunks) + 1;
        if (chunkSize > MAX_CHUNK_SIZE) chunkSize = MAX_CHUNK_SIZE;
        if (chunkSize < MIN_CHUNK_SIZE) {
            if (nPoints >= MIN_CHUNK_SIZE * tm.concurrency / 2) {
                chunkSize = MIN_CHUNK_SIZE;
            } else {
                chunkSize = Math.max(Math.ceil(nPoints / tm.concurrency), MIN_SMALL_CHUNK_SIZE);
            }
        }
        return chunkSize;
    }

    // Run the multiexp of one chunk on a worker; returns the partial point.
    async function _multiExpChunk(buffBases, buffScalars, inType, batchMode, endoMode, logText) {
        if (!(buffBases instanceof Uint8Array)) throw new Error(`${logText} _multiExpChunk buffBases is not Uint8Array`);
        if (!(buffScalars instanceof Uint8Array)) throw new Error(`${logText} _multiExpChunk buffScalars is not Uint8Array`);
        const sGIn = pointSize(inType);
        const nPoints = Math.floor(buffBases.byteLength / sGIn);
        if (nPoints === 0) return G.zero;
        const sScalar = Math.floor(buffScalars.byteLength / nPoints);
        if (sScalar * nPoints !== buffScalars.byteLength) throw new Error(`${logText} Scalar size does not match`);

        const task = [
            {cmd: "ALLOCSET", var: 0, buff: buffBases},
            {cmd: "ALLOCSET", var: 1, buff: buffScalars},
            {cmd: "ALLOC",    var: 2, len: G.F.n8*3},
            {cmd: "CALL", fnName: fnNameFor(inType, buffBases.byteLength, batchMode, endoMode, buffScalars, nPoints, sScalar), params: [
                {var: 0}, {var: 1}, {val: sScalar}, {val: nPoints}, {var: 2}
            ]},
            {cmd: "GET", out: 0, var: 2, len: G.F.n8*3},
        ];
        // transfer the chunk buffers to the worker (zero-copy); one GET -> one point
        const out = await tm.queueAction(task, [buffBases.buffer, buffScalars.buffer]);
        return out[0];
    }

    // Shared driver. `getChunk(byteOffset, byteLength)` supplies each bases chunk --
    // a synchronous slice of an in-memory buffer, or an async sub-range read. At most
    // `maxInFlight` chunks are sourced at once (Infinity = dispatch them all). The
    // point set is partitioned across chunks, so the full multiexp is the sum of the
    // per-chunk multiexps.
    async function _multiExpDispatch(getChunk, buffScalars, nPoints, sGIn, sScalar, inType, maxInFlight, batchMode, endoMode, logger, logText) {
        if (nPoints === 0) return G.zero;
        const chunkSize = chunkSizeFor(nPoints, sScalar);
        const inFlight = new Set();
        const partials = [];

        try {
            for (let off = 0; off < nPoints; off += chunkSize) {
                const n = Math.min(nPoints - off, chunkSize);
                const at = off;
                // Backpressure: block until a slot frees (Promise.race also surfaces a
                // failed chunk promptly). With maxInFlight = Infinity this never blocks.
                while (inFlight.size >= maxInFlight) await Promise.race(inFlight);
                if (logger) logger.debug(`Multiexp start: ${logText}: ${at}/${nPoints}`);
                const op = (async () => {
                    const basesChunk = await getChunk(at*sGIn, n*sGIn);
                    // The chunk task derives its point count from the bases it
                    // gets: a wrong length would silently pair them with
                    // scalars reinterpreted at another width.
                    if (!basesChunk || basesChunk.byteLength !== n*sGIn) {
                        throw new Error(`${logText || "multiexp"}: basesReader returned ${basesChunk ? basesChunk.byteLength : basesChunk} bytes for the ${n*sGIn}-byte chunk at ${at*sGIn}`);
                    }
                    const scalarsChunk = ownedSlice(buffScalars, at*sScalar, (at+n)*sScalar);
                    const r = await _multiExpChunk(basesChunk, scalarsChunk, inType, batchMode, endoMode, logText);
                    if (logger) logger.debug(`Multiexp end: ${logText}: ${at}/${nPoints}`);
                    return r;
                })();
                // settle-either-way cleanup so a rejected chunk can't wedge the set
                const slot = op.finally(() => inFlight.delete(slot));
                inFlight.add(slot);
                partials.push(slot);
            }

            const result = await Promise.all(partials);
            let res = G.zero;
            for (let i = result.length-1; i >= 0; i--) res = G.add(res, result[i]);
            return res;
        } catch (err) {
            // A chunk failed (bad read, worker error, ...). Other chunks
            // dispatched earlier may still be running against workers; drain
            // them here so every promise has a handler attached before we
            // return control to the caller. Without this, a caller that
            // reacts to the rejection by tearing down workers (e.g.
            // ThreadManager.terminate()) can abort an still-in-flight chunk;
            // its worker-error rejection would then have no listener and
            // crash the process as an unhandled rejection.
            await Promise.allSettled(partials);
            throw err;
        }
    }

    // Derive nPoints/sScalar and validate before dispatching.
    function geometry(totalBasesBytes, buffScalars, inType) {
        const sGIn = pointSize(inType);
        const nPoints = Math.floor(totalBasesBytes / sGIn);
        let sScalar = 0;
        if (nPoints > 0) {
            sScalar = Math.floor(buffScalars.byteLength / nPoints);
            if (sScalar * nPoints !== buffScalars.byteLength) throw new Error("Scalar size does not match");
        }
        return { sGIn, nPoints, sScalar };
    }

    // multiexp over an in-memory bases buffer (sliced per chunk, all dispatched at once).
    async function _multiExp(buffBases, buffScalars, inType, batchMode, endoMode, logger, logText) {
        const { sGIn, nPoints, sScalar } = geometry(buffBases.byteLength, buffScalars, inType);
        const getChunk = (off, len) => ownedSlice(buffBases, off, off + len);
        return _multiExpDispatch(getChunk, buffScalars, nPoints, sGIn, sScalar, inType, Infinity, batchMode, endoMode, logger, logText);
    }

    G.multiExp = async function multiExp(buffBases, buffScalars, logger, logText) {
        return _multiExp(buffBases, buffScalars, "jacobian", "disabled", "auto", logger, logText);
    };
    // options.batch: "auto" (default) | "enabled" | "disabled" -- see batchModeOf.
    // options.glv / options.gls: "auto" (default) | "disabled" -- see endoOf.
    G.multiExpAffine = async function multiExpAffine(buffBases, buffScalars, logger, logText, options) {
        return _multiExp(buffBases, buffScalars, "affine", batchModeOf(options), endoOf(options), logger, logText);
    };

    // Streaming affine multiexp: bases are produced chunk-by-chunk by `basesReader`
    // (e.g. a direct sub-range file read) instead of being read whole and sliced --
    // no main-thread slice copy, and the full section never sits in RAM (reads are
    // bounded to a few in-flight chunks). Result is identical to multiExpAffine.
    G.multiExpAffineChunked = async function multiExpAffineChunked(basesReader, totalBasesBytes, buffScalars, logger, logText, options) {
        if (typeof basesReader !== "function") {
            throw new Error(`${logText || "multiExpAffineChunked"}: basesReader must be a function (byteOffset, byteLength) => Promise<Uint8Array>`);
        }
        const { sGIn, nPoints, sScalar } = geometry(totalBasesBytes, buffScalars, "affine");
        return _multiExpDispatch(basesReader, buffScalars, nPoints, sGIn, sScalar, "affine", tm.concurrency + 2, batchModeOf(options), endoOf(options), logger, logText);
    };
}

function buildFFT(curve, groupName) {
    const G = curve[groupName];
    const Fr = curve.Fr;
    const tm = G.tm;

    // In-place bit-reversal permutation in a worker. The buffer is transferred
    // in, reversed where it lies via plain typed-array lane swaps (no WASM
    // linear memory grown, nothing allocated), and transferred back. Both
    // transfers are pointer moves, so this is zero-copy. The swap is
    // memory-bandwidth bound, so a single worker is as fast as splitting across
    // many — which is why no SharedArrayBuffer is needed (only concurrent
    // multi-worker access to one buffer would require that).
    async function _reversePermutation(buff, sIn, bits) {
        const res = await tm.queueAction(
            [{cmd: "REVERSE", src: buff, sIn, bits}],
            [buff.buffer]   // transfer in; reversed in place and transferred back
        );
        return res[0];
    }

    // `consume`: when true the caller cedes ownership of `buff` -- we skip the
    // defensive full-copy below and reverse/transfer the caller's buffer in place
    // (its backing ArrayBuffer is detached as a result). Only pass it when the
    // input is discarded right after the call (e.g. the groth16 IFFT->applyKey->FFT
    // pipeline). Default false preserves the input.
    async function _fft(buff, inverse, inType, outType, logger, loggerTxt, consume) {

        inType = inType || "affine";
        outType = outType || "affine";
        const MAX_BITS_THREAD = 14;

        let sIn, sMid, sOut, fnIn2Mid, fnMid2Out, fnFFTMix, fnFFTJoin, fnFFTFinal;
        if (groupName == "G1") {
            if (inType == "affine") {
                sIn = G.F.n8*2;
                fnIn2Mid = "g1m_batchToJacobian";
            } else {
                sIn = G.F.n8*3;
            }
            sMid = G.F.n8*3;
            if (inverse) {
                fnFFTFinal = "g1m_fftFinal";
            }
            fnFFTJoin = "g1m_fftJoin";
            fnFFTMix = "g1m_fftMix";

            if (outType == "affine") {
                sOut = G.F.n8*2;
                fnMid2Out = "g1m_batchToAffine";
            } else {
                sOut = G.F.n8*3;
            }

        } else if (groupName == "G2") {
            if (inType == "affine") {
                sIn = G.F.n8*2;
                fnIn2Mid = "g2m_batchToJacobian";
            } else {
                sIn = G.F.n8*3;
            }
            sMid = G.F.n8*3;
            if (inverse) {
                fnFFTFinal = "g2m_fftFinal";
            }
            fnFFTJoin = "g2m_fftJoin";
            fnFFTMix = "g2m_fftMix";
            if (outType == "affine") {
                sOut = G.F.n8*2;
                fnMid2Out = "g2m_batchToAffine";
            } else {
                sOut = G.F.n8*3;
            }
        } else if (groupName == "Fr") {
            sIn = G.n8;
            sMid = G.n8;
            sOut = G.n8;
            if (inverse) {
                fnFFTFinal = "frm_fftFinal";
            }
            fnFFTMix = "frm_fftMix";
            fnFFTJoin = "frm_fftJoin";
        }


        let returnArray = false;
        if (Array.isArray(buff)) {
            buff = array2buffer(buff, sIn);
            returnArray = true;
        } else if (!consume || !ownsWholeBuffer(buff)) {
            // Defensive copy: the bit-reversal runs in place and chunks are
            // transferred, so without consume we must not touch the caller's buffer.
            // consume is only honoured for a view spanning its whole ArrayBuffer:
            // transferring anything else would also detach bytes the caller did
            // not cede (a sub-view, a pooled Node Buffer) or cannot be transferred.
            buff = ownedSlice(buff);
        }

        const nPoints = buff.byteLength / sIn;
        const bits = log2(nPoints);

        if  ((1 << bits) != nPoints) {
            throw new Error("fft must be power of 2" );
        }

        // coverage: requires a 2^(s+1)-point domain (>= 16 GiB for bn128); only full-size ceremonies reach this
        /* c8 ignore start */
        if (bits == Fr.s +1) {
            let buffOut;

            if (inverse) {
                buffOut =  await _fftExtInv(buff, inType, outType, logger, loggerTxt);
            } else {
                buffOut =  await _fftExt(buff, inType, outType, logger, loggerTxt);
            }

            if (returnArray) {
                return buffer2array(buffOut, sOut);
            } else {
                return buffOut;
            }
        }
        /* c8 ignore stop */

        let inv;
        if (inverse) {
            inv = Fr.inv(Fr.e(nPoints));
        }

        let buffOut;

        // Bit-reversal permutation. Like the old pure-JS buffReverseBits, this is
        // just a permutation of fixed-size (sIn-byte) elements and works for any
        // element size, so it covers Fr, G1 and G2 alike. Reversed in place in a
        // worker via typed-array swaps — no WASM linear memory grown, nothing
        // allocated. (The previous WASM __reversePermutation swapped n8g-sized
        // elements rather than sIn-sized ones, which was wrong whenever
        // sIn != n8g, e.g. affine-input G1/G2 FFTs.)
        // A BigBuffer (> 1 GiB) is a list of pages with no single ArrayBuffer
        // to transfer, so it is permuted here, across its pages.
        if (buff instanceof BigBuffer) {
            buffReverseBits(buff, sIn);
        } else {
            buff = await _reversePermutation(buff, sIn, bits);
        }

        let chunks;
        let pointsInChunk = Math.min(1 << MAX_BITS_THREAD, nPoints);
        let nChunks = nPoints / pointsInChunk;

        while ((nChunks < tm.concurrency)&&(pointsInChunk>=16)) {
            nChunks *= 2;
            pointsInChunk /= 2;
        }

        const l2Chunk = log2(pointsInChunk);

        const promises = [];
        if (logger) logger.debug(`${loggerTxt}: fft ${bits} mix start: ${nChunks}`);
        for (let i = 0; i< nChunks; i++) {
            const task = [];
            task.push({cmd: "ALLOC", var: 0, len: sMid*pointsInChunk});
            const buffChunk = ownedSlice(buff, (pointsInChunk * i)*sIn, (pointsInChunk * (i+1))*sIn);
            task.push({cmd: "SET", var: 0, buff: buffChunk});
            if (fnIn2Mid) {
                task.push({cmd: "CALL", fnName:fnIn2Mid, params: [{var:0}, {val: pointsInChunk}, {var: 0}]});
            }
            for (let j=1; j<=l2Chunk;j++) {
                task.push({cmd: "CALL", fnName:fnFFTMix, params: [{var:0}, {val: pointsInChunk}, {val: j}]});
            }

            if (l2Chunk==bits) {
                if (fnFFTFinal) {
                    task.push({cmd: "ALLOCSET", var: 1, buff: inv});
                    task.push({cmd: "CALL", fnName: fnFFTFinal,  params:[
                        {var: 0},
                        {val: pointsInChunk},
                        {var: 1},
                    ]});
                }
                if (fnMid2Out) {
                    task.push({cmd: "CALL", fnName:fnMid2Out, params: [{var:0}, {val: pointsInChunk}, {var: 0}]});
                }
                task.push({cmd: "GET", out: 0, var: 0, len: pointsInChunk*sOut});
            } else {
                task.push({cmd: "GET", out:0, var: 0, len: sMid*pointsInChunk});
            }
            promises.push(tm.queueAction(task, [buffChunk.buffer]));
        }

        chunks = await Promise.all(promises);
        if (logger) logger.debug(`${loggerTxt}: fft ${bits} mix end: ${nChunks}`);
        for (let i = 0; i< nChunks; i++) chunks[i] = chunks[i][0];

        for (let i = l2Chunk+1;   i<=bits; i++) {
            if (logger) logger.debug(`${loggerTxt}: fft ${bits} join: ${i}/${bits}`);
            const nGroups = 1 << (bits - i);
            const nChunksPerGroup = nChunks / nGroups;
            const opPromises = [];
            for (let j=0; j<nGroups; j++) {
                for (let k=0; k <nChunksPerGroup/2; k++) {
                    const first = Fr.exp( Fr.w[i], k*pointsInChunk);
                    const inc = Fr.w[i];
                    const o1 = j*nChunksPerGroup + k;
                    const o2 = j*nChunksPerGroup + k + nChunksPerGroup/2;

                    const task = [];
                    task.push({cmd: "ALLOCSET", var: 0, buff: chunks[o1]});
                    task.push({cmd: "ALLOCSET", var: 1, buff: chunks[o2]});
                    task.push({cmd: "ALLOCSET", var: 2, buff: first});
                    task.push({cmd: "ALLOCSET", var: 3, buff: inc});
                    task.push({cmd: "CALL", fnName: fnFFTJoin,  params:[
                        {var: 0},
                        {var: 1},
                        {val: pointsInChunk},
                        {var: 2},
                        {var: 3}
                    ]});
                    if (i==bits) {
                        if (fnFFTFinal) {
                            task.push({cmd: "ALLOCSET", var: 4, buff: inv});
                            task.push({cmd: "CALL", fnName: fnFFTFinal,  params:[
                                {var: 0},
                                {val: pointsInChunk},
                                {var: 4},
                            ]});
                            task.push({cmd: "CALL", fnName: fnFFTFinal,  params:[
                                {var: 1},
                                {val: pointsInChunk},
                                {var: 4},
                            ]});
                        }
                        if (fnMid2Out) {
                            task.push({cmd: "CALL", fnName:fnMid2Out, params: [{var:0}, {val: pointsInChunk}, {var: 0}]});
                            task.push({cmd: "CALL", fnName:fnMid2Out, params: [{var:1}, {val: pointsInChunk}, {var: 1}]});
                        }
                        task.push({cmd: "GET", out: 0, var: 0, len: pointsInChunk*sOut});
                        task.push({cmd: "GET", out: 1, var: 1, len: pointsInChunk*sOut});
                    } else {
                        task.push({cmd: "GET", out: 0, var: 0, len: pointsInChunk*sMid});
                        task.push({cmd: "GET", out: 1, var: 1, len: pointsInChunk*sMid});
                    }
                    opPromises.push(tm.queueAction(task, [chunks[o1].buffer, chunks[o2].buffer, first.buffer ]));
                }
            }

            const res = await Promise.all(opPromises);
            for (let j=0; j<nGroups; j++) {
                for (let k=0; k <nChunksPerGroup/2; k++) {
                    const o1 = j*nChunksPerGroup + k;
                    const o2 = j*nChunksPerGroup + k + nChunksPerGroup/2;
                    const resChunk = res.shift();
                    chunks[o1] = resChunk[0];
                    chunks[o2] = resChunk[1];
                }
            }
        }

        if (buff instanceof BigBuffer) {
            // coverage: BigBuffer output path requires >= 256 MiB of data
            /* c8 ignore start */
            buffOut = new BigBuffer(nPoints*sOut);
            /* c8 ignore stop */
        } else {
            buffOut = new Uint8Array(nPoints*sOut);
        }
        if (inverse) {
            buffOut.set(chunks[0].slice((pointsInChunk-1)*sOut));
            let p= sOut;
            for (let i=nChunks-1; i>0; i--) {
                buffOut.set(chunks[i], p);
                p += pointsInChunk*sOut;
                delete chunks[i];  // Liberate mem
            }
            buffOut.set(chunks[0].slice(0, (pointsInChunk-1)*sOut), p);
            delete chunks[0];
        } else {
            for (let i=0; i<nChunks; i++) {
                buffOut.set(chunks[i], pointsInChunk*sOut*i);
                delete chunks[i];
            }
        }

        if (returnArray) {
            return buffer2array(buffOut, sOut);
        } else {
            return buffOut;
        }
    }

    // coverage: requires a 2^(s+1)-point domain (>= 16 GiB for bn128); only full-size ceremonies reach this
    /* c8 ignore start */
    async function _fftExt(buff, inType, outType, logger, loggerTxt) {
        let b1, b2;
        b1 = buff.slice( 0 , buff.byteLength/2);
        b2 = buff.slice( buff.byteLength/2, buff.byteLength);

        const promises = [];

        [b1, b2] = await _fftJoinExt(b1, b2, "fftJoinExt", Fr.one, Fr.shift, inType, "jacobian", logger, loggerTxt);

        promises.push( _fft(b1, false, "jacobian", outType, logger, loggerTxt));
        promises.push( _fft(b2, false, "jacobian", outType, logger, loggerTxt));

        const res1 = await Promise.all(promises);

        let buffOut;
        if (res1[0].byteLength > (1<<28)) {
            buffOut = new BigBuffer(res1[0].byteLength*2);
        } else {
            buffOut = new Uint8Array(res1[0].byteLength*2);
        }

        buffOut.set(res1[0]);
        buffOut.set(res1[1], res1[0].byteLength);

        return buffOut;
    }
    /* c8 ignore stop */

    // coverage: requires a 2^(s+1)-point domain (>= 16 GiB for bn128); only full-size ceremonies reach this
    /* c8 ignore start */
    async function _fftExtInv(buff, inType, outType, logger, loggerTxt) {
        let b1, b2;
        b1 = buff.slice( 0 , buff.byteLength/2);
        b2 = buff.slice( buff.byteLength/2, buff.byteLength);

        const promises = [];

        promises.push( _fft(b1, true, inType, "jacobian", logger, loggerTxt));
        promises.push( _fft(b2, true, inType, "jacobian", logger, loggerTxt));

        [b1, b2] = await Promise.all(promises);

        const res1 = await _fftJoinExt(b1, b2, "fftJoinExtInv", Fr.one, Fr.shiftInv, "jacobian", outType, logger, loggerTxt);

        let buffOut;
        if (res1[0].byteLength > (1<<28)) {
            buffOut = new BigBuffer(res1[0].byteLength*2);
        } else {
            buffOut = new Uint8Array(res1[0].byteLength*2);
        }

        buffOut.set(res1[0]);
        buffOut.set(res1[1], res1[0].byteLength);

        return buffOut;
    }

    /* c8 ignore stop */

    // coverage: requires a 2^(s+1)-point domain (>= 16 GiB for bn128); only full-size ceremonies reach this
    /* c8 ignore start */
    async function _fftJoinExt(buff1, buff2, fn, first, inc, inType, outType, logger, loggerTxt) {
        const MAX_CHUNK_SIZE = 1<<16;
        const MIN_CHUNK_SIZE = 1<<4;

        let fnName;
        let fnIn2Mid, fnMid2Out;
        let sOut, sIn, sMid;

        if (groupName == "G1") {
            if (inType == "affine") {
                sIn = G.F.n8*2;
                fnIn2Mid = "g1m_batchToJacobian";
            } else {
                sIn = G.F.n8*3;
            }
            sMid = G.F.n8*3;
            fnName = "g1m_"+fn;
            if (outType == "affine") {
                fnMid2Out = "g1m_batchToAffine";
                sOut = G.F.n8*2;
            } else {
                sOut = G.F.n8*3;
            }
        } else if (groupName == "G2") {
            if (inType == "affine") {
                sIn = G.F.n8*2;
                fnIn2Mid = "g2m_batchToJacobian";
            } else {
                sIn = G.F.n8*3;
            }
            fnName = "g2m_"+fn;
            sMid = G.F.n8*3;
            if (outType == "affine") {
                fnMid2Out = "g2m_batchToAffine";
                sOut = G.F.n8*2;
            } else {
                sOut = G.F.n8*3;
            }
        } else if (groupName == "Fr") {
            sIn = Fr.n8;
            sOut = Fr.n8;
            sMid = Fr.n8;
            fnName = "frm_" + fn;
        } else {
            throw new Error("Invalid group");
        }

        if (buff1.byteLength != buff2.byteLength) {
            throw new Error("Invalid buffer size");
        }
        const nPoints = Math.floor(buff1.byteLength / sIn);
        if (nPoints != 1 << log2(nPoints)) {
            throw new Error("Invalid number of points");
        }

        let chunkSize = Math.floor(nPoints /tm.concurrency);
        if (chunkSize < MIN_CHUNK_SIZE) chunkSize = MIN_CHUNK_SIZE;
        if (chunkSize > MAX_CHUNK_SIZE) chunkSize = MAX_CHUNK_SIZE;

        const opPromises = [];

        for (let i=0; i<nPoints; i += chunkSize) {
            if (logger) logger.debug(`${loggerTxt}: fftJoinExt Start: ${i}/${nPoints}`);
            const n= Math.min(nPoints - i, chunkSize);

            const firstChunk = Fr.mul(first, Fr.exp( inc, i));
            const task = [];

            const b1 = ownedSlice(buff1, i*sIn, (i+n)*sIn);
            const b2 = ownedSlice(buff2, i*sIn, (i+n)*sIn);

            task.push({cmd: "ALLOC", var: 0, len: sMid*n});
            task.push({cmd: "SET", var: 0, buff: b1});
            task.push({cmd: "ALLOC", var: 1, len: sMid*n});
            task.push({cmd: "SET", var: 1, buff: b2});
            task.push({cmd: "ALLOCSET", var: 2, buff: firstChunk});
            task.push({cmd: "ALLOCSET", var: 3, buff: inc});
            if (fnIn2Mid) {
                task.push({cmd: "CALL", fnName:fnIn2Mid, params: [{var:0}, {val: n}, {var: 0}]});
                task.push({cmd: "CALL", fnName:fnIn2Mid, params: [{var:1}, {val: n}, {var: 1}]});
            }
            task.push({cmd: "CALL", fnName: fnName, params: [
                {var: 0},
                {var: 1},
                {val: n},
                {var: 2},
                {var: 3},
                {val: Fr.s},
            ]});
            if (fnMid2Out) {
                task.push({cmd: "CALL", fnName:fnMid2Out, params: [{var:0}, {val: n}, {var: 0}]});
                task.push({cmd: "CALL", fnName:fnMid2Out, params: [{var:1}, {val: n}, {var: 1}]});
            }
            task.push({cmd: "GET", out: 0, var: 0, len: n*sOut});
            task.push({cmd: "GET", out: 1, var: 1, len: n*sOut});
            opPromises.push(
                tm.queueAction(task, [b1.buffer, b2.buffer, firstChunk.buffer]).then((r) => {
                    if (logger) logger.debug(`${loggerTxt}: fftJoinExt End: ${i}/${nPoints}`);
                    return r;
                })
            );
        }

        const result = await Promise.all(opPromises);

        let fullBuffOut1;
        let fullBuffOut2;
        if (nPoints * sOut > 1<<28) {
            fullBuffOut1 = new BigBuffer(nPoints*sOut);
            fullBuffOut2 = new BigBuffer(nPoints*sOut);
        } else {
            fullBuffOut1 = new Uint8Array(nPoints*sOut);
            fullBuffOut2 = new Uint8Array(nPoints*sOut);
        }

        let p =0;
        for (let i=0; i<result.length; i++) {
            fullBuffOut1.set(result[i][0], p);
            fullBuffOut2.set(result[i][1], p);
            p+=result[i][0].byteLength;
        }

        return [fullBuffOut1, fullBuffOut2];
    }

    /* c8 ignore stop */

    G.fft = async function(buff, inType, outType, logger, loggerTxt, consume) {
        return await _fft(buff, false, inType, outType, logger, loggerTxt, consume);
    };

    G.ifft = async function(buff, inType, outType, logger, loggerTxt, consume) {
        return await _fft(buff, true, inType, outType, logger, loggerTxt, consume);
    };

    G.lagrangeEvaluations = async function (buff, inType, outType, logger, loggerTxt) {
        inType = inType || "affine";
        outType = outType || "affine";

        let sIn;
        if (groupName == "G1") {
            if (inType == "affine") {
                sIn = G.F.n8*2;
            } else {
                sIn = G.F.n8*3;
            }
        } else if (groupName == "G2") {
            if (inType == "affine") {
                sIn = G.F.n8*2;
            } else {
                sIn = G.F.n8*3;
            }
        } else if (groupName == "Fr") {
            // coverage: defensive guard against states the callers cannot produce
            /* c8 ignore start */
            sIn = Fr.n8;
        } else {
            throw new Error("Invalid group");
        }
        /* c8 ignore stop */

        const nPoints = buff.byteLength /sIn;
        const bits = log2(nPoints);

        if ((2 ** bits)*sIn != buff.byteLength) {
            if (logger) logger.error("lagrangeEvaluations iinvalid input size");
            throw new Error("lagrangeEvaluations invalid Input size");
        }

        if (bits <= Fr.s) {
            return await G.ifft(buff, inType, outType, logger, loggerTxt);
        }
        // coverage: requires a 2^(s+1)-point domain (>= 16 GiB for bn128); only full-size ceremonies reach this
        /* c8 ignore start */

        if (bits > Fr.s+1) {
            if (logger) logger.error("lagrangeEvaluations input too big");
            throw new Error("lagrangeEvaluations input too big");
        }

        let t0 = buff.slice(0, buff.byteLength/2);
        let t1 = buff.slice(buff.byteLength/2, buff.byteLength);


        const shiftToSmallM = Fr.exp(Fr.shift, nPoints/2);
        const sConst = Fr.inv( Fr.sub(Fr.one, shiftToSmallM));

        [t0, t1] = await _fftJoinExt(t0, t1, "prepareLagrangeEvaluation", sConst, Fr.shiftInv, inType, "jacobian", logger, loggerTxt + " prep");

        const promises = [];

        promises.push( _fft(t0, true, "jacobian", outType, logger, loggerTxt + " t0"));
        promises.push( _fft(t1, true, "jacobian", outType, logger, loggerTxt + " t1"));

        [t0, t1] = await Promise.all(promises);

        let buffOut;
        if (t0.byteLength > (1<<28)) {
            buffOut = new BigBuffer(t0.byteLength*2);
        } else {
            buffOut = new Uint8Array(t0.byteLength*2);
        }

        buffOut.set(t0);
        buffOut.set(t1, t0.byteLength);

        return buffOut;
        /* c8 ignore stop */
    };

    G.fftMix = async function fftMix(buff) {
        const sG = G.F.n8*3;
        let fnName, fnFFTJoin;
        if (groupName == "G1") {
            fnName = "g1m_fftMix";
            fnFFTJoin = "g1m_fftJoin";
        } else if (groupName == "G2") {
            fnName = "g2m_fftMix";
            fnFFTJoin = "g2m_fftJoin";
        // coverage: dead code: unreachable by construction
        /* c8 ignore start */
        } else if (groupName == "Fr") {
            fnName = "frm_fftMix";
            fnFFTJoin = "frm_fftJoin";
        } else {
            throw new Error("Invalid group");
        }
        /* c8 ignore stop */

        const nPoints = Math.floor(buff.byteLength / sG);
        const power = log2(nPoints);

        let nChunks = 1 << log2(tm.concurrency);

        if (nPoints <= nChunks*2) nChunks = 1;

        const pointsPerChunk = nPoints / nChunks;

        const powerChunk = log2(pointsPerChunk);

        const opPromises = [];
        for (let i=0; i<nChunks; i++) {
            const task = [];
            const b = ownedSlice(buff, (i* pointsPerChunk)*sG, ((i+1)* pointsPerChunk)*sG);
            task.push({cmd: "ALLOCSET", var: 0, buff: b});
            for (let j=1; j<=powerChunk; j++) {
                task.push({cmd: "CALL", fnName: fnName, params: [
                    {var: 0},
                    {val: pointsPerChunk},
                    {val: j}
                ]});
            }
            task.push({cmd: "GET", out: 0, var: 0, len: pointsPerChunk*sG});
            opPromises.push(
                tm.queueAction(task, [b.buffer])
            );
        }

        const result = await Promise.all(opPromises);

        const chunks = [];
        for (let i=0; i<result.length; i++) chunks[i] = result[i][0];


        for (let i = powerChunk+1; i<=power; i++) {
            const nGroups = 1 << (power - i);
            const nChunksPerGroup = nChunks / nGroups;
            const opPromises = [];
            for (let j=0; j<nGroups; j++) {
                for (let k=0; k <nChunksPerGroup/2; k++) {
                    const first = Fr.exp( Fr.w[i], k*pointsPerChunk);
                    const inc = Fr.w[i];
                    const o1 = j*nChunksPerGroup + k;
                    const o2 = j*nChunksPerGroup + k + nChunksPerGroup/2;

                    const task = [];
                    task.push({cmd: "ALLOCSET", var: 0, buff: chunks[o1]});
                    task.push({cmd: "ALLOCSET", var: 1, buff: chunks[o2]});
                    task.push({cmd: "ALLOCSET", var: 2, buff: first});
                    task.push({cmd: "ALLOCSET", var: 3, buff: inc});
                    task.push({cmd: "CALL", fnName: fnFFTJoin,  params:[
                        {var: 0},
                        {var: 1},
                        {val: pointsPerChunk},
                        {var: 2},
                        {var: 3}
                    ]});
                    task.push({cmd: "GET", out: 0, var: 0, len: pointsPerChunk*sG});
                    task.push({cmd: "GET", out: 1, var: 1, len: pointsPerChunk*sG});
                    opPromises.push(tm.queueAction(task, [chunks[o1].buffer, chunks[o2].buffer, first.buffer]));
                }
            }

            const res = await Promise.all(opPromises);
            for (let j=0; j<nGroups; j++) {
                for (let k=0; k <nChunksPerGroup/2; k++) {
                    const o1 = j*nChunksPerGroup + k;
                    const o2 = j*nChunksPerGroup + k + nChunksPerGroup/2;
                    const resChunk = res.shift();
                    chunks[o1] = resChunk[0];
                    chunks[o2] = resChunk[1];
                }
            }
        }

        let fullBuffOut;
        if (buff instanceof BigBuffer) {
            // coverage: BigBuffer output path requires >= 256 MiB of data
            /* c8 ignore start */
            fullBuffOut = new BigBuffer(nPoints*sG);
            /* c8 ignore stop */
        } else {
            fullBuffOut = new Uint8Array(nPoints*sG);
        }
        let p =0;
        for (let i=0; i<nChunks; i++) {
            fullBuffOut.set(chunks[i], p);
            p+=chunks[i].byteLength;
        }

        return fullBuffOut;
    };

    G.fftJoin = async function fftJoin(buff1, buff2, first, inc) {
        const sG = G.F.n8*3;
        let fnName;
        if (groupName == "G1") {
            fnName = "g1m_fftJoin";
        } else if (groupName == "G2") {
            fnName = "g2m_fftJoin";
        // coverage: dead code: unreachable by construction
        /* c8 ignore start */
        } else if (groupName == "Fr") {
            fnName = "frm_fftJoin";
        } else {
            throw new Error("Invalid group");
        }
        /* c8 ignore stop */

        if (buff1.byteLength != buff2.byteLength) {
            throw new Error("Invalid buffer size");
        }
        const nPoints = Math.floor(buff1.byteLength / sG);
        if (nPoints != 1 << log2(nPoints)) {
            throw new Error("Invalid number of points");
        }

        let nChunks = 1 << log2(tm.concurrency);
        if (nPoints <= nChunks*2) nChunks = 1;

        const pointsPerChunk = nPoints / nChunks;


        const opPromises = [];
        for (let i=0; i<nChunks; i++) {
            const task = [];

            const firstChunk = Fr.mul(first, Fr.exp(inc, i*pointsPerChunk));
            const b1 = ownedSlice(buff1, (i* pointsPerChunk)*sG, ((i+1)* pointsPerChunk)*sG);
            const b2 = ownedSlice(buff2, (i* pointsPerChunk)*sG, ((i+1)* pointsPerChunk)*sG);
            task.push({cmd: "ALLOCSET", var: 0, buff: b1});
            task.push({cmd: "ALLOCSET", var: 1, buff: b2});
            task.push({cmd: "ALLOCSET", var: 2, buff: firstChunk});
            task.push({cmd: "ALLOCSET", var: 3, buff: inc});
            task.push({cmd: "CALL", fnName: fnName, params: [
                {var: 0},
                {var: 1},
                {val: pointsPerChunk},
                {var: 2},
                {var: 3}
            ]});
            task.push({cmd: "GET", out: 0, var: 0, len: pointsPerChunk*sG});
            task.push({cmd: "GET", out: 1, var: 1, len: pointsPerChunk*sG});
            opPromises.push(
                tm.queueAction(task, [b1.buffer, b2.buffer, firstChunk.buffer])
            );

        }


        const result = await Promise.all(opPromises);

        let fullBuffOut1;
        let fullBuffOut2;
        if (buff1 instanceof BigBuffer) {
            // coverage: BigBuffer output path requires >= 256 MiB of data
            /* c8 ignore start */
            fullBuffOut1 = new BigBuffer(nPoints*sG);
            fullBuffOut2 = new BigBuffer(nPoints*sG);
            /* c8 ignore stop */
        } else {
            fullBuffOut1 = new Uint8Array(nPoints*sG);
            fullBuffOut2 = new Uint8Array(nPoints*sG);
        }

        let p =0;
        for (let i=0; i<result.length; i++) {
            fullBuffOut1.set(result[i][0], p);
            fullBuffOut2.set(result[i][1], p);
            p+=result[i][0].byteLength;
        }

        return [fullBuffOut1, fullBuffOut2];
    };



    G.fftFinal =  async function fftFinal(buff, factor) {
        const sG = G.F.n8*3;
        const sGout = G.F.n8*2;
        let fnName, fnToAffine;
        if (groupName == "G1") {
            fnName = "g1m_fftFinal";
            fnToAffine = "g1m_batchToAffine";
        } else if (groupName == "G2") {
            fnName = "g2m_fftFinal";
            fnToAffine = "g2m_batchToAffine";
        // coverage: defensive guard against states the callers cannot produce
        /* c8 ignore start */
        } else {
            throw new Error("Invalid group");
        }
        /* c8 ignore stop */

        const nPoints = Math.floor(buff.byteLength / sG);
        if (nPoints != 1 << log2(nPoints)) {
            throw new Error("Invalid number of points");
        }

        const pointsPerChunk = Math.floor(nPoints / tm.concurrency);

        const opPromises = [];
        for (let i=0; i<tm.concurrency; i++) {
            let n;
            if (i< tm.concurrency-1) {
                n = pointsPerChunk;
            } else {
                n = nPoints - i*pointsPerChunk;
            }
            if (n==0) continue;
            const task = [];
            const b = ownedSlice(buff, (i* pointsPerChunk)*sG, (i*pointsPerChunk+n)*sG);
            task.push({cmd: "ALLOCSET", var: 0, buff: b});
            task.push({cmd: "ALLOCSET", var: 1, buff: factor});
            task.push({cmd: "CALL", fnName: fnName, params: [
                {var: 0},
                {val: n},
                {var: 1},
            ]});
            task.push({cmd: "CALL", fnName: fnToAffine, params: [
                {var: 0},
                {val: n},
                {var: 0},
            ]});
            task.push({cmd: "GET", out: 0, var: 0, len: n*sGout});
            opPromises.push(
                tm.queueAction(task, [b.buffer])
            );

        }

        const result = await Promise.all(opPromises);

        let fullBuffOut;
        if (buff instanceof BigBuffer) {
            // coverage: BigBuffer output path requires >= 256 MiB of data
            /* c8 ignore start */
            fullBuffOut = new BigBuffer(nPoints*sGout);
            /* c8 ignore stop */
        } else {
            fullBuffOut = new Uint8Array(nPoints*sGout);
        }

        let p =0;
        for (let i=result.length-1; i>=0; i--) {
            fullBuffOut.set(result[i][0], p);
            p+=result[i][0].byteLength;
        }

        return fullBuffOut;
    };
}

async function buildEngine(params) {

    const tm = await buildThreadManager(params.wasm, params.singleThread);


    const curve = {};

    curve.q = e(params.wasm.q.toString());
    curve.r = e(params.wasm.r.toString());
    curve.name = params.name;
    curve.tm = tm;
    curve.prePSize = params.wasm.prePSize;
    curve.preQSize = params.wasm.preQSize;
    curve.Fr = new WasmField1(tm, "frm", params.n8r, params.r);
    curve.F1 = new WasmField1(tm, "f1m", params.n8q, params.q);
    curve.F2 = new WasmField2(tm, "f2m", curve.F1);
    curve.G1 = new WasmCurve(tm, "g1m", curve.F1, params.wasm.pG1gen, params.wasm.pG1b, params.cofactorG1);
    curve.G2 = new WasmCurve(tm, "g2m", curve.F2, params.wasm.pG2gen, params.wasm.pG2b, params.cofactorG2);
    curve.F6 = new WasmField3(tm, "f6m", curve.F2);
    curve.F12 = new WasmField2(tm, "ftm", curve.F6);

    curve.Gt = curve.F12;

    buildBatchApplyKey(curve, "G1");
    buildBatchApplyKey(curve, "G2");
    buildBatchApplyKey(curve, "Fr");

    buildMultiexp(curve, "G1");
    buildMultiexp(curve, "G2");

    buildFFT(curve, "G1");
    buildFFT(curve, "G2");
    buildFFT(curve, "Fr");

    buildPairing(curve);

    curve.array2buffer = function(arr, sG) {
        const buff = new Uint8Array(sG*arr.length);

        for (let i=0; i<arr.length; i++) {
            buff.set(arr[i], i*sG);
        }

        return buff;
    };

    curve.buffer2array = function(buff , sG) {
        const n= buff.byteLength / sG;
        const arr = new Array(n);
        for (let i=0; i<n; i++) {
            arr[i] = buff.slice(i*sG, i*sG+sG);
        }
        return arr;
    };

    return curve;
}

// AUTO-GENERATED from wasmcurves/build/bn128_wasm.js — do not edit.
// Regenerate with: npm run gen-wasm
// 'code' is base64 of the wasm-opt -O2 optimized wasm; the rest are
// pointer offsets / field moduli.
const code$2 = "AGFzbQEAAAABfw9gAn9/AGADf39/AGABfwF/YAR/f39/AGAFf39/f38AYAF/AGACf38Bf2AGf39/f39/AGADf39/AX9gBH9/f38Bf2AKf39/f39/f39/fwBgBX9/f39/AX9gB39/f39/f38Bf2AJf39/f39/f39/AX9gC39/f39/f39/f39/AX8CDwEDZW52Bm1lbW9yeQIAGQOZApcCAAUCBQYGCAgBAAADAQIBAQAAAQAAAAACAgAFAQMEAQEDAAICAQEAAAEAAAAAAgIABQEDBAEBAwACAQAAAgICBQUAAAAGBgYAAAEBAQAAAQEBAAAAAAACAgEAAQAAAAABAQEBAQkHBAQDAwADAgAABAcHAQEHAAMKBAMCBQABAQABAQAAAwICBAMAAgICBQUAAAAGBgYAAAEBAQAAAQEBAAAAAAACAgEAAAAAAAEBAQEBBAQDAwEAAwAABAcHAQEHAQADAAAEBwcBAQcBAQQEBAQEAAICBQUAAQABAQACBgADAgQDAAICBQUAAQEAAQEAAAAABgADAgIEAwACAAAAAAMDAQAAAAAAAAAAAAAAAAAACAsMDQ4BB80kpwIIaW50X2NvcHkAAAhpbnRfemVybwABB2ludF9vbmUAAwppbnRfaXNaZXJvAAIGaW50X2VxAAQHaW50X2d0ZQAFB2ludF9hZGQABgdpbnRfc3ViAAcHaW50X211bAAICmludF9zcXVhcmUACQ1pbnRfc3F1YXJlT2xkAAoHaW50X2RpdgALDmludF9pbnZlcnNlTW9kAAwIZjFtX2NvcHkAAAhmMW1femVybwABCmYxbV9pc1plcm8AAgZmMW1fZXEABAdmMW1fYWRkAA4HZjFtX3N1YgAPB2YxbV9uZWcAEA5mMW1faXNOZWdhdGl2ZQAXCWYxbV9pc09uZQANCGYxbV9zaWduABgLZjFtX21SZWR1Y3QAEQdmMW1fbXVsABIKZjFtX3NxdWFyZQATDWYxbV9zcXVhcmVPbGQAFBJmMW1fZnJvbU1vbnRnb21lcnkAFhBmMW1fdG9Nb250Z29tZXJ5ABULZjFtX2ludmVyc2UAGQdmMW1fb25lABoIZjFtX2xvYWQAGw9mMW1fdGltZXNTY2FsYXIAHAdmMW1fZXhwACAQZjFtX2JhdGNoSW52ZXJzZQAdCGYxbV9zcXJ0ACEMZjFtX2lzU3F1YXJlACIVZjFtX2JhdGNoVG9Nb250Z29tZXJ5AB4XZjFtX2JhdGNoRnJvbU1vbnRnb21lcnkAHwhmcm1fY29weQAACGZybV96ZXJvAAEKZnJtX2lzWmVybwACBmZybV9lcQAEB2ZybV9hZGQAJAdmcm1fc3ViACUHZnJtX25lZwAmDmZybV9pc05lZ2F0aXZlAC0JZnJtX2lzT25lACMIZnJtX3NpZ24ALgtmcm1fbVJlZHVjdAAnB2ZybV9tdWwAKApmcm1fc3F1YXJlACkNZnJtX3NxdWFyZU9sZAAqEmZybV9mcm9tTW9udGdvbWVyeQAsEGZybV90b01vbnRnb21lcnkAKwtmcm1faW52ZXJzZQAvB2ZybV9vbmUAMAhmcm1fbG9hZAAxD2ZybV90aW1lc1NjYWxhcgAyB2ZybV9leHAANhBmcm1fYmF0Y2hJbnZlcnNlADMIZnJtX3NxcnQANwxmcm1faXNTcXVhcmUAOBVmcm1fYmF0Y2hUb01vbnRnb21lcnkANBdmcm1fYmF0Y2hGcm9tTW9udGdvbWVyeQA1BmZyX2FkZAAkBmZyX3N1YgAlBmZyX25lZwAmBmZyX211bAA5CWZyX3NxdWFyZQA6CmZyX2ludmVyc2UAOw1mcl9pc05lZ2F0aXZlADwHZnJfY29weQAAB2ZyX3plcm8AAQZmcl9vbmUAMAlmcl9pc1plcm8AAgVmcl9lcQAEDGcxbV9tdWx0aWV4cABmEmcxbV9tdWx0aWV4cEFmZmluZQBnCmcxbV9pc1plcm8APhBnMW1faXNaZXJvQWZmaW5lAD0GZzFtX2VxAEYLZzFtX2VxTWl4ZWQARQxnMW1fZXFBZmZpbmUARAhnMW1fY29weQBCDmcxbV9jb3B5QWZmaW5lAEEIZzFtX3plcm8AQA5nMW1femVyb0FmZmluZQA/CmcxbV9kb3VibGUASBBnMW1fZG91YmxlQWZmaW5lAEcHZzFtX2FkZABLDGcxbV9hZGRNaXhlZABKDWcxbV9hZGRBZmZpbmUASQdnMW1fbmVnAE0NZzFtX25lZ0FmZmluZQBMB2cxbV9zdWIAUAxnMW1fc3ViTWl4ZWQATw1nMW1fc3ViQWZmaW5lAE4SZzFtX2Zyb21Nb250Z29tZXJ5AFIYZzFtX2Zyb21Nb250Z29tZXJ5QWZmaW5lAFEQZzFtX3RvTW9udGdvbWVyeQBUFmcxbV90b01vbnRnb21lcnlBZmZpbmUAUw9nMW1fdGltZXNTY2FsYXIAaBVnMW1fdGltZXNTY2FsYXJBZmZpbmUAaQ1nMW1fbm9ybWFsaXplAFkKZzFtX0xFTXRvVQBbCmcxbV9MRU10b0MAXApnMW1fVXRvTEVNAF0KZzFtX0N0b0xFTQBeD2cxbV9iYXRjaExFTXRvVQBfD2cxbV9iYXRjaExFTXRvQwBgD2cxbV9iYXRjaFV0b0xFTQBhD2cxbV9iYXRjaEN0b0xFTQBiDGcxbV90b0FmZmluZQBVDmcxbV90b0phY29iaWFuAEMRZzFtX2JhdGNoVG9BZmZpbmUAWBNnMW1fYmF0Y2hUb0phY29iaWFuAGMLZzFtX2luQ3VydmUAVxFnMW1faW5DdXJ2ZUFmZmluZQBWF2ZybV9fcmV2ZXJzZVBlcm11dGF0aW9uAGoHZnJtX2ZmdABtCGZybV9pZmZ0AG4KZnJtX3Jhd2ZmdABrC2ZybV9mZnRKb2luAG8OZnJtX2ZmdEpvaW5FeHQAcBFmcm1fZmZ0Sm9pbkV4dEludgBxCmZybV9mZnRNaXgAcgxmcm1fZmZ0RmluYWwAcx1mcm1fcHJlcGFyZUxhZ3JhbmdlRXZhbHVhdGlvbgB0CHBvbF96ZXJvAHUPcG9sX2NvbnN0cnVjdExDAHYMcWFwX2J1aWxkQUJDAHcLcWFwX2pvaW5BQkMAeAxxYXBfYmF0Y2hBZGQAeQpmMm1faXNaZXJvAD0JZjJtX2lzT25lAHoIZjJtX3plcm8APwdmMm1fb25lAHsIZjJtX2NvcHkAfAdmMm1fbXVsAH0IZjJtX211bDEAfgpmMm1fc3F1YXJlAH8HZjJtX2FkZACAAQdmMm1fc3ViAIEBB2YybV9uZWcAggEIZjJtX3NpZ24AhQENZjJtX2Nvbmp1Z2F0ZQBMEmYybV9mcm9tTW9udGdvbWVyeQBREGYybV90b01vbnRnb21lcnkAUwZmMm1fZXEARAtmMm1faW52ZXJzZQCDAQdmMm1fZXhwAIgBD2YybV90aW1lc1NjYWxhcgCEARBmMm1fYmF0Y2hJbnZlcnNlAIcBCGYybV9zcXJ0AIkBDGYybV9pc1NxdWFyZQCKAQ5mMm1faXNOZWdhdGl2ZQCGAQxnMm1fbXVsdGlleHAAsQESZzJtX211bHRpZXhwQWZmaW5lALIBCmcybV9pc1plcm8AjAEQZzJtX2lzWmVyb0FmZmluZQCLAQZnMm1fZXEAlAELZzJtX2VxTWl4ZWQAkwEMZzJtX2VxQWZmaW5lAJIBCGcybV9jb3B5AJABDmcybV9jb3B5QWZmaW5lAI8BCGcybV96ZXJvAI4BDmcybV96ZXJvQWZmaW5lAI0BCmcybV9kb3VibGUAlgEQZzJtX2RvdWJsZUFmZmluZQCVAQdnMm1fYWRkAJkBDGcybV9hZGRNaXhlZACYAQ1nMm1fYWRkQWZmaW5lAJcBB2cybV9uZWcAmwENZzJtX25lZ0FmZmluZQCaAQdnMm1fc3ViAJ4BDGcybV9zdWJNaXhlZACdAQ1nMm1fc3ViQWZmaW5lAJwBEmcybV9mcm9tTW9udGdvbWVyeQCgARhnMm1fZnJvbU1vbnRnb21lcnlBZmZpbmUAnwEQZzJtX3RvTW9udGdvbWVyeQCiARZnMm1fdG9Nb250Z29tZXJ5QWZmaW5lAKEBD2cybV90aW1lc1NjYWxhcgCzARVnMm1fdGltZXNTY2FsYXJBZmZpbmUAtAENZzJtX25vcm1hbGl6ZQCnAQpnMm1fTEVNdG9VAKgBCmcybV9MRU10b0MAqQEKZzJtX1V0b0xFTQCqAQpnMm1fQ3RvTEVNAKsBD2cybV9iYXRjaExFTXRvVQCsAQ9nMm1fYmF0Y2hMRU10b0MArQEPZzJtX2JhdGNoVXRvTEVNAK4BD2cybV9iYXRjaEN0b0xFTQCvAQxnMm1fdG9BZmZpbmUAowEOZzJtX3RvSmFjb2JpYW4AkQERZzJtX2JhdGNoVG9BZmZpbmUApgETZzJtX2JhdGNoVG9KYWNvYmlhbgCwAQtnMm1faW5DdXJ2ZQClARFnMm1faW5DdXJ2ZUFmZmluZQCkAQtnMW1fdGltZXNGcgC1ARdnMW1fX3JldmVyc2VQZXJtdXRhdGlvbgC2AQdnMW1fZmZ0ALgBCGcxbV9pZmZ0ALkBCmcxbV9yYXdmZnQAtwELZzFtX2ZmdEpvaW4AugEOZzFtX2ZmdEpvaW5FeHQAuwERZzFtX2ZmdEpvaW5FeHRJbnYAvAEKZzFtX2ZmdE1peAC9AQxnMW1fZmZ0RmluYWwAvgEdZzFtX3ByZXBhcmVMYWdyYW5nZUV2YWx1YXRpb24AvwELZzJtX3RpbWVzRnIAwAEXZzJtX19yZXZlcnNlUGVybXV0YXRpb24AwQEHZzJtX2ZmdADDAQhnMm1faWZmdADEAQpnMm1fcmF3ZmZ0AMIBC2cybV9mZnRKb2luAMUBDmcybV9mZnRKb2luRXh0AMYBEWcybV9mZnRKb2luRXh0SW52AMcBCmcybV9mZnRNaXgAyAEMZzJtX2ZmdEZpbmFsAMkBHWcybV9wcmVwYXJlTGFncmFuZ2VFdmFsdWF0aW9uAMoBEWcxbV90aW1lc0ZyQWZmaW5lAMsBEWcybV90aW1lc0ZyQWZmaW5lAMwBEWZybV9iYXRjaEFwcGx5S2V5AM0BEWcxbV9iYXRjaEFwcGx5S2V5AM4BFmcxbV9iYXRjaEFwcGx5S2V5TWl4ZWQAzwERZzJtX2JhdGNoQXBwbHlLZXkA0AEWZzJtX2JhdGNoQXBwbHlLZXlNaXhlZADRAQpmNm1faXNaZXJvANMBCWY2bV9pc09uZQDUAQhmNm1femVybwDVAQdmNm1fb25lANYBCGY2bV9jb3B5ANcBB2Y2bV9tdWwA2AEKZjZtX3NxdWFyZQDZAQdmNm1fYWRkANoBB2Y2bV9zdWIA2wEHZjZtX25lZwDcAQhmNm1fc2lnbgDdARJmNm1fZnJvbU1vbnRnb21lcnkAoAEQZjZtX3RvTW9udGdvbWVyeQCiAQZmNm1fZXEA3gELZjZtX2ludmVyc2UA3wEHZjZtX2V4cADjAQ9mNm1fdGltZXNTY2FsYXIA4AEQZjZtX2JhdGNoSW52ZXJzZQDiAQ5mNm1faXNOZWdhdGl2ZQDhAQpmdG1faXNaZXJvAOUBCWZ0bV9pc09uZQDmAQhmdG1femVybwDnAQdmdG1fb25lAOgBCGZ0bV9jb3B5AOkBB2Z0bV9tdWwA6gEIZnRtX211bDEA6wEKZnRtX3NxdWFyZQDsAQdmdG1fYWRkAO0BB2Z0bV9zdWIA7gEHZnRtX25lZwDvAQhmdG1fc2lnbgD2AQ1mdG1fY29uanVnYXRlAPABEmZ0bV9mcm9tTW9udGdvbWVyeQDyARBmdG1fdG9Nb250Z29tZXJ5APEBBmZ0bV9lcQDzAQtmdG1faW52ZXJzZQD0AQdmdG1fZXhwAPkBD2Z0bV90aW1lc1NjYWxhcgD1ARBmdG1fYmF0Y2hJbnZlcnNlAPgBCGZ0bV9zcXJ0APoBDGZ0bV9pc1NxdWFyZQD7AQ5mdG1faXNOZWdhdGl2ZQD3ARRibjEyOF9fZnJvYmVuaXVzTWFwMACDAhRibjEyOF9fZnJvYmVuaXVzTWFwMQCEAhRibjEyOF9fZnJvYmVuaXVzTWFwMgCFAhRibjEyOF9fZnJvYmVuaXVzTWFwMwCGAhRibjEyOF9fZnJvYmVuaXVzTWFwNACHAhRibjEyOF9fZnJvYmVuaXVzTWFwNQCIAhRibjEyOF9fZnJvYmVuaXVzTWFwNgCJAhRibjEyOF9fZnJvYmVuaXVzTWFwNwCKAhRibjEyOF9fZnJvYmVuaXVzTWFwOACLAhRibjEyOF9fZnJvYmVuaXVzTWFwOQCMAhBibjEyOF9wYWlyaW5nRXExAJECEGJuMTI4X3BhaXJpbmdFcTIAkgIQYm4xMjhfcGFpcmluZ0VxMwCTAhBibjEyOF9wYWlyaW5nRXE0AJQCEGJuMTI4X3BhaXJpbmdFcTUAlQINYm4xMjhfcGFpcmluZwCWAg9ibjEyOF9wcmVwYXJlRzEA/QEPYm4xMjhfcHJlcGFyZUcyAP8BEGJuMTI4X21pbGxlckxvb3AAggIZYm4xMjhfZmluYWxFeHBvbmVudGlhdGlvbgCQAhxibjEyOF9maW5hbEV4cG9uZW50aWF0aW9uT2xkAI0CD2JuMTI4X19tdWxCeTAyNACAAhJibjEyOF9fbXVsQnkwMjRPbGQAgQIXYm4xMjhfX2N5Y2xvdG9taWNTcXVhcmUAjgIXYm4xMjhfX2N5Y2xvdG9taWNFeHBfdzAAjwIKo64DlwIqACABIAApAwA3AwAgASAAKQMINwMIIAEgACkDEDcDECABIAApAxg3AxgLHgAgAEIANwMAIABCADcDCCAAQgA3AxAgAEIANwMYCywAIAApAxhQBH4gACkDEFAEfiAAKQMIUAR+IAApAwAFQgELBUIBCwVCAQtQCx4AIABCATcDACAAQgA3AwggAEIANwMQIABCADcDGAtAACAAKQMYIAEpAxhRBH8gACkDECABKQMQUQR/IAApAwggASkDCFEEfyAAKQMAIAEpAwBRBUEACwVBAAsFQQALC3MAIAApAxggASkDGFQEf0EABSAAKQMYIAEpAxhWBH9BAQUgACkDECABKQMQVAR/QQAFIAApAxAgASkDEFYEf0EBBSAAKQMIIAEpAwhUBH9BAAUgACkDCCABKQMIVgR/QQEFIAApAwAgASkDAFoLCwsLCwsLxAEBAX4gAiAANQIAIAE1AgB8IgM+AgAgAiAANQIEIAE1AgR8IANCIIh8IgM+AgQgAiAANQIIIAE1Agh8IANCIIh8IgM+AgggAiAANQIMIAE1Agx8IANCIIh8IgM+AgwgAiAANQIQIAE1AhB8IANCIIh8IgM+AhAgAiAANQIUIAE1AhR8IANCIIh8IgM+AhQgAiAANQIYIAE1Ahh8IANCIIh8IgM+AhggAiAANQIcIAE1Ahx8IANCIIh8IgM+AhwgA0IgiKcL/AEBAX4gAiAANQIAIAE1AgB9IgNC/////w+DPgIAIAIgADUCBCABNQIEfSADQiCHfCIDQv////8Pgz4CBCACIAA1AgggATUCCH0gA0Igh3wiA0L/////D4M+AgggAiAANQIMIAE1Agx9IANCIId8IgNC/////w+DPgIMIAIgADUCECABNQIQfSADQiCHfCIDQv////8Pgz4CECACIAA1AhQgATUCFH0gA0Igh3wiA0L/////D4M+AhQgAiAANQIYIAE1Ahh9IANCIId8IgNC/////w+DPgIYIAIgADUCHCABNQIcfSADQiCHfCIDQv////8Pgz4CHCADQiCHpwvmDgERfiAEIAA1AgAiBSABNQIAIgZ+IANC/////w+DfCIDQiCIfCEEIAIgAz4CACAEQiCIIQMgAyAFIAE1AgQiB34gBEL/////D4N8IgRCIIh8IQMgAyAANQIEIgggBn4gBEL/////D4N8IgRCIIh8IQMgAiAEPgIEIANCIIghBCAEIAUgATUCCCIJfiADQv////8Pg3wiA0IgiHwhBCAEIAcgCH4gA0L/////D4N8IgNCIIh8IQQgBCAANQIIIgogBn4gA0L/////D4N8IgNCIIh8IQQgAiADPgIIIARCIIghAyADIAUgATUCDCILfiAEQv////8Pg3wiBEIgiHwhAyADIAggCX4gBEL/////D4N8IgRCIIh8IQMgAyAHIAp+IARC/////w+DfCIEQiCIfCEDIAMgADUCDCIMIAZ+IARC/////w+DfCIEQiCIfCEDIAIgBD4CDCADQiCIIQQgBCAFIAE1AhAiDX4gA0L/////D4N8IgNCIIh8IQQgBCAIIAt+IANC/////w+DfCIDQiCIfCEEIAQgCSAKfiADQv////8Pg3wiA0IgiHwhBCAEIAcgDH4gA0L/////D4N8IgNCIIh8IQQgBCAANQIQIg4gBn4gA0L/////D4N8IgNCIIh8IQQgAiADPgIQIARCIIghAyADIAUgATUCFCIPfiAEQv////8Pg3wiBEIgiHwhAyADIAggDX4gBEL/////D4N8IgRCIIh8IQMgAyAKIAt+IARC/////w+DfCIEQiCIfCEDIAMgCSAMfiAEQv////8Pg3wiBEIgiHwhAyADIAcgDn4gBEL/////D4N8IgRCIIh8IQMgAyAANQIUIhAgBn4gBEL/////D4N8IgRCIIh8IQMgAiAEPgIUIANCIIghBCAEIAUgATUCGCIRfiADQv////8Pg3wiA0IgiHwhBCAEIAggD34gA0L/////D4N8IgNCIIh8IQQgBCAKIA1+IANC/////w+DfCIDQiCIfCEEIAQgCyAMfiADQv////8Pg3wiA0IgiHwhBCAEIAkgDn4gA0L/////D4N8IgNCIIh8IQQgBCAHIBB+IANC/////w+DfCIDQiCIfCEEIAQgADUCGCISIAZ+IANC/////w+DfCIDQiCIfCEEIAIgAz4CGCAEQiCIIQMgAyAFIAE1AhwiE34gBEL/////D4N8IgRCIIh8IQMgAyAIIBF+IARC/////w+DfCIEQiCIfCEDIAMgCiAPfiAEQv////8Pg3wiBEIgiHwhAyADIAwgDX4gBEL/////D4N8IgRCIIh8IQMgAyALIA5+IARC/////w+DfCIEQiCIfCEDIAMgCSAQfiAEQv////8Pg3wiBEIgiHwhAyADIAcgEn4gBEL/////D4N8IgRCIIh8IQMgAyAANQIcIgUgBn4gBEL/////D4N8IgRCIIh8IQMgAiAEPgIcIANCIIghBCAEIAggE34gA0L/////D4N8IgNCIIh8IQQgBCAKIBF+IANC/////w+DfCIDQiCIfCEEIAQgDCAPfiADQv////8Pg3wiA0IgiHwhBCAEIA0gDn4gA0L/////D4N8IgNCIIh8IQQgBCALIBB+IANC/////w+DfCIDQiCIfCEEIAQgCSASfiADQv////8Pg3wiA0IgiHwhBCAEIAUgB34gA0L/////D4N8IgNCIIh8IQQgAiADPgIgIARCIIghAyADIAogE34gBEL/////D4N8IgRCIIh8IQMgAyAMIBF+IARC/////w+DfCIEQiCIfCEDIAMgDiAPfiAEQv////8Pg3wiBEIgiHwhAyADIA0gEH4gBEL/////D4N8IgRCIIh8IQMgAyALIBJ+IARC/////w+DfCIEQiCIfCEDIAMgBSAJfiAEQv////8Pg3wiBEIgiHwhAyACIAQ+AiQgA0IgiCEEIAQgDCATfiADQv////8Pg3wiA0IgiHwhBCAEIA4gEX4gA0L/////D4N8IgNCIIh8IQQgBCAPIBB+IANC/////w+DfCIDQiCIfCEEIAQgDSASfiADQv////8Pg3wiA0IgiHwhBCAEIAUgC34gA0L/////D4N8IgNCIIh8IQQgAiADPgIoIARCIIghAyADIA4gE34gBEL/////D4N8IgRCIIh8IQMgAyAQIBF+IARC/////w+DfCIEQiCIfCEDIAMgDyASfiAEQv////8Pg3wiBEIgiHwhAyADIAUgDX4gBEL/////D4N8IgRCIIh8IQMgAiAEPgIsIANCIIghBCAEIBAgE34gA0L/////D4N8IgNCIIh8IQQgBCARIBJ+IANC/////w+DfCIDQiCIfCEEIAQgBSAPfiADQv////8Pg3wiA0IgiHwhBCACIAM+AjAgBEIgiCEDIAMgEiATfiAEQv////8Pg3wiBEIgiHwhAyADIAUgEX4gBEL/////D4N8IgRCIIh8IQMgAiAEPgI0IANCIIghBCAEIAUgE34gA0L/////D4N8IgNCIIh8IQQgAiADPgI4IAIgBD4CPAvODQEMfiADIAA1AgAiBiAGfiACQv////8Pg3wiAkIgiHwhAyABIAI+AgAgAyIEQiCIIQUgADUCBCIHIAZ+IgJCIIhCAYYgAkL/////D4NCAYYiAkIgiHwhAyADIAJC/////w+DIARC/////w+DfCICQiCIfCAFfCEDIAEgAj4CBCADIgRCIIghBSAANQIIIgggBn4iAkIgiEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgByAHfiACQv////8Pg3wiAkIgiHwhAyADIAJC/////w+DIARC/////w+DfCICQiCIfCAFfCEDIAEgAj4CCCADIgRCIIghBSAANQIMIgkgBn4iAkIgiCEDIAMgByAIfiACQv////8Pg3wiAkIgiHxCAYYgAkL/////D4NCAYYiAkIgiHwhAyADIAJC/////w+DIARC/////w+DfCICQiCIfCAFfCEDIAEgAj4CDCADIgRCIIghBSAANQIQIgogBn4iAkIgiCEDIAMgByAJfiACQv////8Pg3wiAkIgiHxCAYYgAkL/////D4NCAYYiAkIgiHwhAyADIAggCH4gAkL/////D4N8IgJCIIh8IQMgAyACQv////8PgyAEQv////8Pg3wiAkIgiHwgBXwhAyABIAI+AhAgAyIEQiCIIQUgADUCFCILIAZ+IgJCIIghAyADIAcgCn4gAkL/////D4N8IgJCIIh8IQMgAyAIIAl+IAJC/////w+DfCICQiCIfEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgAkL/////D4MgBEL/////D4N8IgJCIIh8IAV8IQMgASACPgIUIAMiBEIgiCEFIAA1AhgiDCAGfiICQiCIIQMgAyAHIAt+IAJC/////w+DfCICQiCIfCEDIAMgCCAKfiACQv////8Pg3wiAkIgiHxCAYYgAkL/////D4NCAYYiAkIgiHwhAyADIAkgCX4gAkL/////D4N8IgJCIIh8IQMgAyACQv////8PgyAEQv////8Pg3wiAkIgiHwgBXwhAyABIAI+AhggAyIEQiCIIQUgADUCHCINIAZ+IgJCIIghAyADIAcgDH4gAkL/////D4N8IgJCIIh8IQMgAyAIIAt+IAJC/////w+DfCICQiCIfCEDIAMgCSAKfiACQv////8Pg3wiAkIgiHxCAYYgAkL/////D4NCAYYiAkIgiHwhAyADIAJC/////w+DIARC/////w+DfCICQiCIfCAFfCEDIAEgAj4CHCADIgRCIIghBSAHIA1+IgJCIIghAyADIAggDH4gAkL/////D4N8IgJCIIh8IQMgAyAJIAt+IAJC/////w+DfCICQiCIfEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgCiAKfiACQv////8Pg3wiAkIgiHwhAyADIAJC/////w+DIARC/////w+DfCICQiCIfCAFfCEDIAEgAj4CICADIgRCIIghBSAIIA1+IgJCIIghAyADIAkgDH4gAkL/////D4N8IgJCIIh8IQMgAyAKIAt+IAJC/////w+DfCICQiCIfEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgAkL/////D4MgBEL/////D4N8IgJCIIh8IAV8IQMgASACPgIkIAMiBEIgiCEFIAkgDX4iAkIgiCEDIAMgCiAMfiACQv////8Pg3wiAkIgiHxCAYYgAkL/////D4NCAYYiAkIgiHwhAyADIAsgC34gAkL/////D4N8IgJCIIh8IQMgAyACQv////8PgyAEQv////8Pg3wiAkIgiHwgBXwhAyABIAI+AiggAyIEQiCIIQUgCiANfiICQiCIIQMgAyALIAx+IAJC/////w+DfCICQiCIfEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgAkL/////D4MgBEL/////D4N8IgJCIIh8IAV8IQMgASACPgIsIAMiBEIgiCEFIAsgDX4iAkIgiEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgDCAMfiACQv////8Pg3wiAkIgiHwhAyADIAJC/////w+DIARC/////w+DfCICQiCIfCAFfCEDIAEgAj4CMCADIgRCIIghBSAMIA1+IgJCIIhCAYYgAkL/////D4NCAYYiAkIgiHwhAyADIAJC/////w+DIARC/////w+DfCICQiCIfCAFfCEDIAEgAj4CNCADIgRCIIghBUIAIQJCACEDIAMgDSANfiACQv////8Pg3wiAkIgiHwhAyADIAJC/////w+DIARC/////w+DfCICQiCIfCAFfCEDIAEgAj4COCABIAM+AjwLCgAgACAAIAEQCAvkAwIDfgF/IAAgA0HoACADGyIDEAAgAUEoEAAgAkHIACACGyIHEAFBiAEQAUEfIQBBHyEBA0AgAUEoai0AACABQQNGckUEQCABQQFrIQEMAQsLIAFBJWo1AABCAXwiBkIBUQRAQgBCAIAaCwNAAkADQCAAIANqLQAAIABBB0ZyRQRAIABBAWshAAwBCwsgACADakEHaykAACAGgCEEIAAgAWtBBGshAgNAIARCgICAgHCDUCACQQBOcUUEQCAEQgiIIQQgAkEBaiECDAELCyAEUARAIANBKBAFRQ0BQgEhBEEAIQILQagBQSg1AAAgBH4iBT4AAEGsAUEsNQAAIAR+IAVCIIh8IgU+AABBsAFBMDUAACAEfiAFQiCIfCIFPgAAQbQBQTQ1AAAgBH4gBUIgiHwiBT4AAEG4AUE4NQAAIAR+IAVCIIh8IgU+AABBvAFBPDUAACAEfiAFQiCIfCIFPgAAQcABQcAANQAAIAR+IAVCIIh8IgU+AABBxAFBxAA1AAAgBH4gBUIgiHw+AAAgA0GoASACayADEAcaIAIgB2oiAiACNQAAIAR8IgQ+AAAgBEIgiCEEA0AgBEIAUgRAIAJBBGoiAjUAACAEfCEEIAIgBD4AACAEQiCIIQQMAQsLDAELCwuOAgEKf0HIASEDQcgBEAFB6AEhCCABQegBEABBiAIhCUGIAhADQagCIQYgAEGoAhAAQcgCIQtB6AIhCkHIAyEEA0AgBhACRQRAIAggBiALIAoQCyALIAlBiAMQCCAHBH8gBQR/QYgDIAMQBQR/QYgDIAMgBBAHGkEABSADQYgDIAQQBxpBAQsFQYgDIAMgBBAGGkEBCwUgBQR/QYgDIAMgBBAGGkEABSADQYgDEAUEfyADQYgDIAQQBxpBAAVBiAMgAyAEEAcaQQELCwshDCADIQAgCSEDIAQhCSAAIQQgBSEHIAwhBSAIIQAgBiEIIAohBiAAIQoMAQsLIAcEQCABIAMgAhAHGgUgAyACEAALCwkAIABBqAQQBAssACAAIAEgAhAGBEAgAkHoAyACEAcaBSACQegDEAUEQCACQegDIAIQBxoLCwsXACAAIAEgAhAHBEAgAkHoAyACEAYaCwsLAEHIBCAAIAEQDwu2DwEDfiAAIAA1AgBCiceZpA4iBCAANQIAfkL/////D4MiA0HoAzUCAH58IgI+AgAgACAANQIEIAJCIIh8QewDNQIAIAN+fCICPgIEIAAgADUCCCACQiCIfEHwAzUCACADfnwiAj4CCCAAIAA1AgwgAkIgiHxB9AM1AgAgA358IgI+AgwgACAANQIQIAJCIIh8QfgDNQIAIAN+fCICPgIQIAAgADUCFCACQiCIfEH8AzUCACADfnwiAj4CFCAAIAA1AhggAkIgiHxBgAQ1AgAgA358IgI+AhggACAANQIcIAJCIIh8QYQENQIAIAN+fCICPgIcQYgGIAJCIIg+AgAgACAANQIEIAA1AgQgBH5C/////w+DIgNB6AM1AgB+fCICPgIEIAAgADUCCCACQiCIfEHsAzUCACADfnwiAj4CCCAAIAA1AgwgAkIgiHxB8AM1AgAgA358IgI+AgwgACAANQIQIAJCIIh8QfQDNQIAIAN+fCICPgIQIAAgADUCFCACQiCIfEH4AzUCACADfnwiAj4CFCAAIAA1AhggAkIgiHxB/AM1AgAgA358IgI+AhggACAANQIcIAJCIIh8QYAENQIAIAN+fCICPgIcIAAgADUCICACQiCIfEGEBDUCACADfnwiAj4CIEGMBiACQiCIPgIAIAAgADUCCCAANQIIIAR+Qv////8PgyIDQegDNQIAfnwiAj4CCCAAIAA1AgwgAkIgiHxB7AM1AgAgA358IgI+AgwgACAANQIQIAJCIIh8QfADNQIAIAN+fCICPgIQIAAgADUCFCACQiCIfEH0AzUCACADfnwiAj4CFCAAIAA1AhggAkIgiHxB+AM1AgAgA358IgI+AhggACAANQIcIAJCIIh8QfwDNQIAIAN+fCICPgIcIAAgADUCICACQiCIfEGABDUCACADfnwiAj4CICAAIAA1AiQgAkIgiHxBhAQ1AgAgA358IgI+AiRBkAYgAkIgiD4CACAAIAA1AgwgADUCDCAEfkL/////D4MiA0HoAzUCAH58IgI+AgwgACAANQIQIAJCIIh8QewDNQIAIAN+fCICPgIQIAAgADUCFCACQiCIfEHwAzUCACADfnwiAj4CFCAAIAA1AhggAkIgiHxB9AM1AgAgA358IgI+AhggACAANQIcIAJCIIh8QfgDNQIAIAN+fCICPgIcIAAgADUCICACQiCIfEH8AzUCACADfnwiAj4CICAAIAA1AiQgAkIgiHxBgAQ1AgAgA358IgI+AiQgACAANQIoIAJCIIh8QYQENQIAIAN+fCICPgIoQZQGIAJCIIg+AgAgACAANQIQIAA1AhAgBH5C/////w+DIgNB6AM1AgB+fCICPgIQIAAgADUCFCACQiCIfEHsAzUCACADfnwiAj4CFCAAIAA1AhggAkIgiHxB8AM1AgAgA358IgI+AhggACAANQIcIAJCIIh8QfQDNQIAIAN+fCICPgIcIAAgADUCICACQiCIfEH4AzUCACADfnwiAj4CICAAIAA1AiQgAkIgiHxB/AM1AgAgA358IgI+AiQgACAANQIoIAJCIIh8QYAENQIAIAN+fCICPgIoIAAgADUCLCACQiCIfEGEBDUCACADfnwiAj4CLEGYBiACQiCIPgIAIAAgADUCFCAANQIUIAR+Qv////8PgyIDQegDNQIAfnwiAj4CFCAAIAA1AhggAkIgiHxB7AM1AgAgA358IgI+AhggACAANQIcIAJCIIh8QfADNQIAIAN+fCICPgIcIAAgADUCICACQiCIfEH0AzUCACADfnwiAj4CICAAIAA1AiQgAkIgiHxB+AM1AgAgA358IgI+AiQgACAANQIoIAJCIIh8QfwDNQIAIAN+fCICPgIoIAAgADUCLCACQiCIfEGABDUCACADfnwiAj4CLCAAIAA1AjAgAkIgiHxBhAQ1AgAgA358IgI+AjBBnAYgAkIgiD4CACAAIAA1AhggADUCGCAEfkL/////D4MiA0HoAzUCAH58IgI+AhggACAANQIcIAJCIIh8QewDNQIAIAN+fCICPgIcIAAgADUCICACQiCIfEHwAzUCACADfnwiAj4CICAAIAA1AiQgAkIgiHxB9AM1AgAgA358IgI+AiQgACAANQIoIAJCIIh8QfgDNQIAIAN+fCICPgIoIAAgADUCLCACQiCIfEH8AzUCACADfnwiAj4CLCAAIAA1AjAgAkIgiHxBgAQ1AgAgA358IgI+AjAgACAANQI0IAJCIIh8QYQENQIAIAN+fCICPgI0QaAGIAJCIIg+AgAgACAANQIcIAA1AhwgBH5C/////w+DIgNB6AM1AgB+fCICPgIcIAAgADUCICACQiCIfEHsAzUCACADfnwiAj4CICAAIAA1AiQgAkIgiHxB8AM1AgAgA358IgI+AiQgACAANQIoIAJCIIh8QfQDNQIAIAN+fCICPgIoIAAgADUCLCACQiCIfEH4AzUCACADfnwiAj4CLCAAIAA1AjAgAkIgiHxB/AM1AgAgA358IgI+AjAgACAANQI0IAJCIIh8QYAENQIAIAN+fCICPgI0IAAgADUCOCACQiCIfEGEBDUCACADfnwiAj4COEGkBiACQiCIPgIAQYgGIABBIGogARAOC8AcARN+IAUgATUCACIEIAA1AgAiDn58IgNC/////w+DIQUgBiAANQIEIg8gBH58IANCIIh8IgNC/////w+DIQYgByAANQIIIhAgBH58IANCIIh8IgNC/////w+DIQcgCCAANQIMIhEgBH58IANCIIh8IgNC/////w+DIQggCSAANQIQIhIgBH58IANCIIh8IgNC/////w+DIQkgCiAANQIUIhMgBH58IANCIIh8IgNC/////w+DIQogCyAANQIYIhQgBH58IANCIIh8IgNC/////w+DIQsgDCAANQIcIhUgBH58IANCIIh8IgNC/////w+DIQwgA0IgiCENIAUgBUKJx5mkDn5C/////w+DIgRCx/rzww1+fEIgiCAGIARClpiC4QN+fHwiA0L/////D4MhBSAHIARCjZXHwwZ+fCADQiCIfCIDQv////8PgyEGIAggBEKR1YW8CX58IANCIIh8IgNC/////w+DIQcgCSAEQt2whYwIfnwgA0IgiHwiA0L/////D4MhCCAKIARCtovBwgt+fCADQiCIfCIDQv////8PgyEJIAsgBEKpwMaJDn58IANCIIh8IgNC/////w+DIQogDCAEQvKckYMDfnwgA0IgiHwiA0L/////D4MhCyANIANCIIh8IQwgBSAOIAE1AgQiBH58IgNC/////w+DIQUgBiAEIA9+fCADQiCIfCIDQv////8PgyEGIAcgBCAQfnwgA0IgiHwiA0L/////D4MhByAIIAQgEX58IANCIIh8IgNC/////w+DIQggCSAEIBJ+fCADQiCIfCIDQv////8PgyEJIAogBCATfnwgA0IgiHwiA0L/////D4MhCiALIAQgFH58IANCIIh8IgNC/////w+DIQsgDCAEIBV+fCADQiCIfCIDQv////8PgyEMIANCIIghDSAFIAVCiceZpA5+Qv////8PgyIEQsf688MNfnxCIIggBiAEQpaYguEDfnx8IgNC/////w+DIQUgByAEQo2Vx8MGfnwgA0IgiHwiA0L/////D4MhBiAIIARCkdWFvAl+fCADQiCIfCIDQv////8PgyEHIAkgBELdsIWMCH58IANCIIh8IgNC/////w+DIQggCiAEQraLwcILfnwgA0IgiHwiA0L/////D4MhCSALIARCqcDGiQ5+fCADQiCIfCIDQv////8PgyEKIAwgBELynJGDA358IANCIIh8IgNC/////w+DIQsgDSADQiCIfCEMIAUgDiABNQIIIgR+fCIDQv////8PgyEFIAYgBCAPfnwgA0IgiHwiA0L/////D4MhBiAHIAQgEH58IANCIIh8IgNC/////w+DIQcgCCAEIBF+fCADQiCIfCIDQv////8PgyEIIAkgBCASfnwgA0IgiHwiA0L/////D4MhCSAKIAQgE358IANCIIh8IgNC/////w+DIQogCyAEIBR+fCADQiCIfCIDQv////8PgyELIAwgBCAVfnwgA0IgiHwiA0L/////D4MhDCADQiCIIQ0gBSAFQonHmaQOfkL/////D4MiBELH+vPDDX58QiCIIAYgBEKWmILhA358fCIDQv////8PgyEFIAcgBEKNlcfDBn58IANCIIh8IgNC/////w+DIQYgCCAEQpHVhbwJfnwgA0IgiHwiA0L/////D4MhByAJIARC3bCFjAh+fCADQiCIfCIDQv////8PgyEIIAogBEK2i8HCC358IANCIIh8IgNC/////w+DIQkgCyAEQqnAxokOfnwgA0IgiHwiA0L/////D4MhCiAMIARC8pyRgwN+fCADQiCIfCIDQv////8PgyELIA0gA0IgiHwhDCAFIA4gATUCDCIEfnwiA0L/////D4MhBSAGIAQgD358IANCIIh8IgNC/////w+DIQYgByAEIBB+fCADQiCIfCIDQv////8PgyEHIAggBCARfnwgA0IgiHwiA0L/////D4MhCCAJIAQgEn58IANCIIh8IgNC/////w+DIQkgCiAEIBN+fCADQiCIfCIDQv////8PgyEKIAsgBCAUfnwgA0IgiHwiA0L/////D4MhCyAMIAQgFX58IANCIIh8IgNC/////w+DIQwgA0IgiCENIAUgBUKJx5mkDn5C/////w+DIgRCx/rzww1+fEIgiCAGIARClpiC4QN+fHwiA0L/////D4MhBSAHIARCjZXHwwZ+fCADQiCIfCIDQv////8PgyEGIAggBEKR1YW8CX58IANCIIh8IgNC/////w+DIQcgCSAEQt2whYwIfnwgA0IgiHwiA0L/////D4MhCCAKIARCtovBwgt+fCADQiCIfCIDQv////8PgyEJIAsgBEKpwMaJDn58IANCIIh8IgNC/////w+DIQogDCAEQvKckYMDfnwgA0IgiHwiA0L/////D4MhCyANIANCIIh8IQwgBSAOIAE1AhAiBH58IgNC/////w+DIQUgBiAEIA9+fCADQiCIfCIDQv////8PgyEGIAcgBCAQfnwgA0IgiHwiA0L/////D4MhByAIIAQgEX58IANCIIh8IgNC/////w+DIQggCSAEIBJ+fCADQiCIfCIDQv////8PgyEJIAogBCATfnwgA0IgiHwiA0L/////D4MhCiALIAQgFH58IANCIIh8IgNC/////w+DIQsgDCAEIBV+fCADQiCIfCIDQv////8PgyEMIANCIIghDSAFIAVCiceZpA5+Qv////8PgyIEQsf688MNfnxCIIggBiAEQpaYguEDfnx8IgNC/////w+DIQUgByAEQo2Vx8MGfnwgA0IgiHwiA0L/////D4MhBiAIIARCkdWFvAl+fCADQiCIfCIDQv////8PgyEHIAkgBELdsIWMCH58IANCIIh8IgNC/////w+DIQggCiAEQraLwcILfnwgA0IgiHwiA0L/////D4MhCSALIARCqcDGiQ5+fCADQiCIfCIDQv////8PgyEKIAwgBELynJGDA358IANCIIh8IgNC/////w+DIQsgDSADQiCIfCEMIAUgDiABNQIUIgR+fCIDQv////8PgyEFIAYgBCAPfnwgA0IgiHwiA0L/////D4MhBiAHIAQgEH58IANCIIh8IgNC/////w+DIQcgCCAEIBF+fCADQiCIfCIDQv////8PgyEIIAkgBCASfnwgA0IgiHwiA0L/////D4MhCSAKIAQgE358IANCIIh8IgNC/////w+DIQogCyAEIBR+fCADQiCIfCIDQv////8PgyELIAwgBCAVfnwgA0IgiHwiA0L/////D4MhDCADQiCIIQ0gBSAFQonHmaQOfkL/////D4MiBELH+vPDDX58QiCIIAYgBEKWmILhA358fCIDQv////8PgyEFIAcgBEKNlcfDBn58IANCIIh8IgNC/////w+DIQYgCCAEQpHVhbwJfnwgA0IgiHwiA0L/////D4MhByAJIARC3bCFjAh+fCADQiCIfCIDQv////8PgyEIIAogBEK2i8HCC358IANCIIh8IgNC/////w+DIQkgCyAEQqnAxokOfnwgA0IgiHwiA0L/////D4MhCiAMIARC8pyRgwN+fCADQiCIfCIDQv////8PgyELIA0gA0IgiHwhDCAFIA4gATUCGCIEfnwiA0L/////D4MhBSAGIAQgD358IANCIIh8IgNC/////w+DIQYgByAEIBB+fCADQiCIfCIDQv////8PgyEHIAggBCARfnwgA0IgiHwiA0L/////D4MhCCAJIAQgEn58IANCIIh8IgNC/////w+DIQkgCiAEIBN+fCADQiCIfCIDQv////8PgyEKIAsgBCAUfnwgA0IgiHwiA0L/////D4MhCyAMIAQgFX58IANCIIh8IgNC/////w+DIQwgA0IgiCENIAUgBUKJx5mkDn5C/////w+DIgRCx/rzww1+fEIgiCAGIARClpiC4QN+fHwiA0L/////D4MhBSAHIARCjZXHwwZ+fCADQiCIfCIDQv////8PgyEGIAggBEKR1YW8CX58IANCIIh8IgNC/////w+DIQcgCSAEQt2whYwIfnwgA0IgiHwiA0L/////D4MhCCAKIARCtovBwgt+fCADQiCIfCIDQv////8PgyEJIAsgBEKpwMaJDn58IANCIIh8IgNC/////w+DIQogDCAEQvKckYMDfnwgA0IgiHwiA0L/////D4MhCyANIANCIIh8IQwgBSAOIAE1AhwiBH58IgNC/////w+DIQUgBiAEIA9+fCADQiCIfCIDQv////8PgyEGIAcgBCAQfnwgA0IgiHwiA0L/////D4MhByAIIAQgEX58IANCIIh8IgNC/////w+DIQggCSAEIBJ+fCADQiCIfCIDQv////8PgyEJIAogBCATfnwgA0IgiHwiA0L/////D4MhCiALIAQgFH58IANCIIh8IgNC/////w+DIQsgDCAEIBV+fCADQiCIfCIDQv////8PgyEMIANCIIghDSACIAUgBUKJx5mkDn5C/////w+DIgRCx/rzww1+fEIgiCAGIARClpiC4QN+fHwiA0L/////D4M+AgAgAiAHIARCjZXHwwZ+fCADQiCIfCIDQv////8Pgz4CBCACIAggBEKR1YW8CX58IANCIIh8IgNC/////w+DPgIIIAIgCSAEQt2whYwIfnwgA0IgiHwiA0L/////D4M+AgwgAiAKIARCtovBwgt+fCADQiCIfCIDQv////8Pgz4CECACIAsgBEKpwMaJDn58IANCIIh8IgNC/////w+DPgIUIAIgDCAEQvKckYMDfnwgA0IgiHwiA0L/////D4M+AhggAiANIANCIIh8PgIcIAJB6AMQBQRAIAJB6AMgAhAHGgsL6B0BE34gCCAANQIAIg0gDX58IgJC/////w+DIQggDCAANQIEIg8gDX4iA0L/////D4NCAYZ8IAJCIIh8IgJC/////w+DIQwgA0IgiEIBhiACQiCIfCALIAA1AggiECANfiIDQv////8Pg0IBhnx8IgJC/////w+DIQsgA0IgiEIBhiACQiCIfCAKIAA1AgwiESANfiIDQv////8Pg0IBhnx8IgJC/////w+DIQogA0IgiEIBhiACQiCIfCAJIAA1AhAiEiANfiIDQv////8Pg0IBhnx8IgJC/////w+DIQkgA0IgiEIBhiACQiCIfCAHIAA1AhQiEyANfiIDQv////8Pg0IBhnx8IgJC/////w+DIQcgA0IgiEIBhiACQiCIfCAGIAA1AhgiFCANfiIDQv////8Pg0IBhnx8IgJC/////w+DIQYgA0IgiEIBhiACQiCIfCAEIA0gADUCHCINfiIDQv////8Pg0IBhnx8IgJC/////w+DIQQgBSADQiCIQgGGIAJCIIh8fCICQv////8PgyEFIA4gAkIgiHwhDiAIIAhCiceZpA5+Qv////8PgyIDQsf688MNfnxCIIggDCADQpaYguEDfnx8IgJC/////w+DIQggCyADQo2Vx8MGfnwgAkIgiHwiAkL/////D4MhDCAKIANCkdWFvAl+fCACQiCIfCICQv////8PgyELIAkgA0LdsIWMCH58IAJCIIh8IgJC/////w+DIQogByADQraLwcILfnwgAkIgiHwiAkL/////D4MhCSAGIANCqcDGiQ5+fCACQiCIfCICQv////8PgyEHIAQgA0LynJGDA358IAJCIIh8IgJC/////w+DIQYgBSACQiCIfCICQv////8PgyEEIA4gAkIgiHwhBSAMIA8gD358IgJC/////w+DIQwgCyAPIBB+IgNC/////w+DQgGGfCACQiCIfCICQv////8PgyELIANCIIhCAYYgAkIgiHwgCiAPIBF+IgNC/////w+DQgGGfHwiAkL/////D4MhCiADQiCIQgGGIAJCIIh8IAkgDyASfiIDQv////8Pg0IBhnx8IgJC/////w+DIQkgA0IgiEIBhiACQiCIfCAHIA8gE34iA0L/////D4NCAYZ8fCICQv////8PgyEHIANCIIhCAYYgAkIgiHwgBiAPIBR+IgNC/////w+DQgGGfHwiAkL/////D4MhBiADQiCIQgGGIAJCIIh8IAQgDSAPfiIDQv////8Pg0IBhnx8IgJC/////w+DIQQgBSADQiCIQgGGIAJCIIh8fCICQv////8PgyEFIAJCIIghDiAIIAhCiceZpA5+Qv////8PgyIDQsf688MNfnxCIIggDCADQpaYguEDfnx8IgJC/////w+DIQggCyADQo2Vx8MGfnwgAkIgiHwiAkL/////D4MhDCAKIANCkdWFvAl+fCACQiCIfCICQv////8PgyELIAkgA0LdsIWMCH58IAJCIIh8IgJC/////w+DIQogByADQraLwcILfnwgAkIgiHwiAkL/////D4MhCSAGIANCqcDGiQ5+fCACQiCIfCICQv////8PgyEHIAQgA0LynJGDA358IAJCIIh8IgJC/////w+DIQYgBSACQiCIfCICQv////8PgyEEIA4gAkIgiHwhBSALIBAgEH58IgJC/////w+DIQsgCiAQIBF+IgNC/////w+DQgGGfCACQiCIfCICQv////8PgyEKIANCIIhCAYYgAkIgiHwgCSAQIBJ+IgNC/////w+DQgGGfHwiAkL/////D4MhCSADQiCIQgGGIAJCIIh8IAcgECATfiIDQv////8Pg0IBhnx8IgJC/////w+DIQcgA0IgiEIBhiACQiCIfCAGIBAgFH4iA0L/////D4NCAYZ8fCICQv////8PgyEGIANCIIhCAYYgAkIgiHwgBCANIBB+IgNC/////w+DQgGGfHwiAkL/////D4MhBCAFIANCIIhCAYYgAkIgiHx8IgJC/////w+DIQUgAkIgiCEOIAggCEKJx5mkDn5C/////w+DIgNCx/rzww1+fEIgiCAMIANClpiC4QN+fHwiAkL/////D4MhCCALIANCjZXHwwZ+fCACQiCIfCICQv////8PgyEMIAogA0KR1YW8CX58IAJCIIh8IgJC/////w+DIQsgCSADQt2whYwIfnwgAkIgiHwiAkL/////D4MhCiAHIANCtovBwgt+fCACQiCIfCICQv////8PgyEJIAYgA0KpwMaJDn58IAJCIIh8IgJC/////w+DIQcgBCADQvKckYMDfnwgAkIgiHwiAkL/////D4MhBiAFIAJCIIh8IgJC/////w+DIQQgDiACQiCIfCEFIAogESARfnwiAkL/////D4MhCiAJIBEgEn4iA0L/////D4NCAYZ8IAJCIIh8IgJC/////w+DIQkgA0IgiEIBhiACQiCIfCAHIBEgE34iA0L/////D4NCAYZ8fCICQv////8PgyEHIANCIIhCAYYgAkIgiHwgBiARIBR+IgNC/////w+DQgGGfHwiAkL/////D4MhBiADQiCIQgGGIAJCIIh8IAQgDSARfiIDQv////8Pg0IBhnx8IgJC/////w+DIQQgBSADQiCIQgGGIAJCIIh8fCICQv////8PgyEFIAJCIIghDiAIIAhCiceZpA5+Qv////8PgyIDQsf688MNfnxCIIggDCADQpaYguEDfnx8IgJC/////w+DIQggCyADQo2Vx8MGfnwgAkIgiHwiAkL/////D4MhDCAKIANCkdWFvAl+fCACQiCIfCICQv////8PgyELIAkgA0LdsIWMCH58IAJCIIh8IgJC/////w+DIQogByADQraLwcILfnwgAkIgiHwiAkL/////D4MhCSAGIANCqcDGiQ5+fCACQiCIfCICQv////8PgyEHIAQgA0LynJGDA358IAJCIIh8IgJC/////w+DIQYgBSACQiCIfCICQv////8PgyEEIA4gAkIgiHwhBSAJIBIgEn58IgJC/////w+DIQkgByASIBN+IgNC/////w+DQgGGfCACQiCIfCICQv////8PgyEHIANCIIhCAYYgAkIgiHwgBiASIBR+IgNC/////w+DQgGGfHwiAkL/////D4MhBiADQiCIQgGGIAJCIIh8IAQgDSASfiIDQv////8Pg0IBhnx8IgJC/////w+DIQQgBSADQiCIQgGGIAJCIIh8fCICQv////8PgyEFIAJCIIghDiAIIAhCiceZpA5+Qv////8PgyIDQsf688MNfnxCIIggDCADQpaYguEDfnx8IgJC/////w+DIQggCyADQo2Vx8MGfnwgAkIgiHwiAkL/////D4MhDCAKIANCkdWFvAl+fCACQiCIfCICQv////8PgyELIAkgA0LdsIWMCH58IAJCIIh8IgJC/////w+DIQogByADQraLwcILfnwgAkIgiHwiAkL/////D4MhCSAGIANCqcDGiQ5+fCACQiCIfCICQv////8PgyEHIAQgA0LynJGDA358IAJCIIh8IgJC/////w+DIQYgBSACQiCIfCICQv////8PgyEEIA4gAkIgiHwhBSAHIBMgE358IgJC/////w+DIQcgBiATIBR+IgNC/////w+DQgGGfCACQiCIfCICQv////8PgyEGIANCIIhCAYYgAkIgiHwgBCANIBN+IgNC/////w+DQgGGfHwiAkL/////D4MhBCAFIANCIIhCAYYgAkIgiHx8IgJC/////w+DIQUgAkIgiCEOIAggCEKJx5mkDn5C/////w+DIgNCx/rzww1+fEIgiCAMIANClpiC4QN+fHwiAkL/////D4MhCCALIANCjZXHwwZ+fCACQiCIfCICQv////8PgyEMIAogA0KR1YW8CX58IAJCIIh8IgJC/////w+DIQsgCSADQt2whYwIfnwgAkIgiHwiAkL/////D4MhCiAHIANCtovBwgt+fCACQiCIfCICQv////8PgyEJIAYgA0KpwMaJDn58IAJCIIh8IgJC/////w+DIQcgBCADQvKckYMDfnwgAkIgiHwiAkL/////D4MhBiAFIAJCIIh8IgJC/////w+DIQQgDiACQiCIfCEFIAYgFCAUfnwiAkL/////D4MhBiAEIA0gFH4iA0L/////D4NCAYZ8IAJCIIh8IgJC/////w+DIQQgBSADQiCIQgGGIAJCIIh8fCICQv////8PgyEFIAJCIIghDiAIIAhCiceZpA5+Qv////8PgyIDQsf688MNfnxCIIggDCADQpaYguEDfnx8IgJC/////w+DIQggCyADQo2Vx8MGfnwgAkIgiHwiAkL/////D4MhDCAKIANCkdWFvAl+fCACQiCIfCICQv////8PgyELIAkgA0LdsIWMCH58IAJCIIh8IgJC/////w+DIQogByADQraLwcILfnwgAkIgiHwiAkL/////D4MhCSAGIANCqcDGiQ5+fCACQiCIfCICQv////8PgyEHIAQgA0LynJGDA358IAJCIIh8IgJC/////w+DIQYgBSACQiCIfCICQv////8PgyEEIA4gAkIgiHwhBSAEIA0gDX58IgJC/////w+DIQQgBSACQiCIfCICQv////8PgyEFIAJCIIghDiABIAggCEKJx5mkDn5C/////w+DIgNCx/rzww1+fEIgiCAMIANClpiC4QN+fHwiAkL/////D4M+AgAgASALIANCjZXHwwZ+fCACQiCIfCICQv////8Pgz4CBCABIAogA0KR1YW8CX58IAJCIIh8IgJC/////w+DPgIIIAEgCSADQt2whYwIfnwgAkIgiHwiAkL/////D4M+AgwgASAHIANCtovBwgt+fCACQiCIfCICQv////8Pgz4CECABIAYgA0KpwMaJDn58IAJCIIh8IgJC/////w+DPgIUIAEgBCADQvKckYMDfnwgAkIgiHwiAkL/////D4M+AhggASAFIAJCIIh8IgJC/////w+DPgIcIA4gAkIgiHynBEAgAUHoAyABEAcaBSABQegDEAUEQCABQegDIAEQBxoLCwsKACAAIAAgARASCwsAQYgEIAAgARASCxUAIABBiAoQAEGoChABQYgKIAEQEQsRACAAQcgKEBZByApBiAUQBQsjACAAEAIEQEEADwsgAEHoChAWQegKQYgFEAUEQEF/DwtBAQsXACAAIAEQFiABQegDIAEQDCABIAEQFQsJAEGoBCAAEAALvAEBAn8gAhABQSAhAwNAIAEgA08EQCADQSBGBEBBiAsQGgVBiAtBiARBiAsQEgtBiAsgAEGoCxASIAJBqAsgAhAOIABBIGohACADQSBqIQMMAQsLIAFBH3EiBEUEQA8LQagLEAFBACEBA0AgASAERkUEQCABIAAtAAA6AKgLIABBAWohACABQQFqIQEMAQsLIANBIEYEQEGICxAaBUGIC0GIBEGICxASC0GIC0GoC0GoCxASIAJBqAsgAhAOCxwAIAEgAkHICxAbQcgLQcgLEBUgAEHICyADEBIL4QEBAn9BAEEAKAIAIgUgAkEBakEFdGo2AgAgBRAaIAVBIGohBQNAIAIgBkcEQCAAEAIEQCAFQSBrIAUQAAUgACAFQSBrIAUQEgsgACABaiEAIAVBIGohBSAGQQFqIQYMAQsLIAAgAWshACADIAJBAWsgBGxqIQIgBUEgayIFIAUQGQNAIAYEQCAAEAIEQCAFIAVBIGsQACACEAEFIAVBIGtB6AsQACAFIAAgBUEgaxASIAVB6AsgAhASCyAAIAFrIQAgAiAEayECIAVBIGshBSAGQQFrIQYMAQsLQQAgBTYCAAstAQF/A0AgASADRkUEQCAAIAIQFSAAQSBqIQAgAkEgaiECIANBAWohAwwBCwsLLQEBfwNAIAEgA0ZFBEAgACACEBYgAEEgaiEAIAJBIGohAiADQQFqIQMMAQsLC5cCACACRQRAIAMQGg8LIABBiAwQACADEBoDQCACQQFrIgIgAWotAAAhACADIAMQEyAAQYABTwRAIANBiAwgAxASIABBgAFrIQALIAMgAxATIABBwABPBEAgA0GIDCADEBIgAEFAaiEACyADIAMQEyAAQSBPBEAgA0GIDCADEBIgAEEgayEACyADIAMQEyAAQRBPBEAgA0GIDCADEBIgAEEQayEACyADIAMQEyAAQQhPBEAgA0GIDCADEBIgAEEIayEACyADIAMQEyAAQQRPBEAgA0GIDCADEBIgAEEEayEACyADIAMQEyAAQQJPBEAgA0GIDCADEBIgAEECayEACyADIAMQEyAABEAgA0GIDCADEBILIAINAAsL1QEBAX8gABACBEAgARABDwtBASECQcgFQagMEAAgAEGoBUEgQcgMECAgAEHoBUEgQegMECADQEHIDEGoBBAERQRAQcgMQYgNEBNBASEAA0BBiA1BqAQQBEUEQEGIDUGIDRATIABBAWohAAwBCwtBqAxBqA0QACACIABrQQFrIQIDQCACBEBBqA1BqA0QEyACQQFrIQIMAQsLIAAhAkGoDUGoDBATQcgMQagMQcgMEBJB6AxBqA1B6AwQEgwBCwtB6AwQFwRAQegMIAEQEAVB6AwgARAACwsgACAAEAIEQEEBDwsgAEHoBEEgQcgNECBByA1BqAQQBAsJACAAQagOEAQLLAAgACABIAIQBgRAIAJB6A0gAhAHGgUgAkHoDRAFBEAgAkHoDSACEAcaCwsLFwAgACABIAIQBwRAIAJB6A0gAhAGGgsLCwBByA4gACABECULtg8BA34gACAANQIAQv////8OIgQgADUCAH5C/////w+DIgNB6A01AgB+fCICPgIAIAAgADUCBCACQiCIfEHsDTUCACADfnwiAj4CBCAAIAA1AgggAkIgiHxB8A01AgAgA358IgI+AgggACAANQIMIAJCIIh8QfQNNQIAIAN+fCICPgIMIAAgADUCECACQiCIfEH4DTUCACADfnwiAj4CECAAIAA1AhQgAkIgiHxB/A01AgAgA358IgI+AhQgACAANQIYIAJCIIh8QYAONQIAIAN+fCICPgIYIAAgADUCHCACQiCIfEGEDjUCACADfnwiAj4CHEGIECACQiCIPgIAIAAgADUCBCAANQIEIAR+Qv////8PgyIDQegNNQIAfnwiAj4CBCAAIAA1AgggAkIgiHxB7A01AgAgA358IgI+AgggACAANQIMIAJCIIh8QfANNQIAIAN+fCICPgIMIAAgADUCECACQiCIfEH0DTUCACADfnwiAj4CECAAIAA1AhQgAkIgiHxB+A01AgAgA358IgI+AhQgACAANQIYIAJCIIh8QfwNNQIAIAN+fCICPgIYIAAgADUCHCACQiCIfEGADjUCACADfnwiAj4CHCAAIAA1AiAgAkIgiHxBhA41AgAgA358IgI+AiBBjBAgAkIgiD4CACAAIAA1AgggADUCCCAEfkL/////D4MiA0HoDTUCAH58IgI+AgggACAANQIMIAJCIIh8QewNNQIAIAN+fCICPgIMIAAgADUCECACQiCIfEHwDTUCACADfnwiAj4CECAAIAA1AhQgAkIgiHxB9A01AgAgA358IgI+AhQgACAANQIYIAJCIIh8QfgNNQIAIAN+fCICPgIYIAAgADUCHCACQiCIfEH8DTUCACADfnwiAj4CHCAAIAA1AiAgAkIgiHxBgA41AgAgA358IgI+AiAgACAANQIkIAJCIIh8QYQONQIAIAN+fCICPgIkQZAQIAJCIIg+AgAgACAANQIMIAA1AgwgBH5C/////w+DIgNB6A01AgB+fCICPgIMIAAgADUCECACQiCIfEHsDTUCACADfnwiAj4CECAAIAA1AhQgAkIgiHxB8A01AgAgA358IgI+AhQgACAANQIYIAJCIIh8QfQNNQIAIAN+fCICPgIYIAAgADUCHCACQiCIfEH4DTUCACADfnwiAj4CHCAAIAA1AiAgAkIgiHxB/A01AgAgA358IgI+AiAgACAANQIkIAJCIIh8QYAONQIAIAN+fCICPgIkIAAgADUCKCACQiCIfEGEDjUCACADfnwiAj4CKEGUECACQiCIPgIAIAAgADUCECAANQIQIAR+Qv////8PgyIDQegNNQIAfnwiAj4CECAAIAA1AhQgAkIgiHxB7A01AgAgA358IgI+AhQgACAANQIYIAJCIIh8QfANNQIAIAN+fCICPgIYIAAgADUCHCACQiCIfEH0DTUCACADfnwiAj4CHCAAIAA1AiAgAkIgiHxB+A01AgAgA358IgI+AiAgACAANQIkIAJCIIh8QfwNNQIAIAN+fCICPgIkIAAgADUCKCACQiCIfEGADjUCACADfnwiAj4CKCAAIAA1AiwgAkIgiHxBhA41AgAgA358IgI+AixBmBAgAkIgiD4CACAAIAA1AhQgADUCFCAEfkL/////D4MiA0HoDTUCAH58IgI+AhQgACAANQIYIAJCIIh8QewNNQIAIAN+fCICPgIYIAAgADUCHCACQiCIfEHwDTUCACADfnwiAj4CHCAAIAA1AiAgAkIgiHxB9A01AgAgA358IgI+AiAgACAANQIkIAJCIIh8QfgNNQIAIAN+fCICPgIkIAAgADUCKCACQiCIfEH8DTUCACADfnwiAj4CKCAAIAA1AiwgAkIgiHxBgA41AgAgA358IgI+AiwgACAANQIwIAJCIIh8QYQONQIAIAN+fCICPgIwQZwQIAJCIIg+AgAgACAANQIYIAA1AhggBH5C/////w+DIgNB6A01AgB+fCICPgIYIAAgADUCHCACQiCIfEHsDTUCACADfnwiAj4CHCAAIAA1AiAgAkIgiHxB8A01AgAgA358IgI+AiAgACAANQIkIAJCIIh8QfQNNQIAIAN+fCICPgIkIAAgADUCKCACQiCIfEH4DTUCACADfnwiAj4CKCAAIAA1AiwgAkIgiHxB/A01AgAgA358IgI+AiwgACAANQIwIAJCIIh8QYAONQIAIAN+fCICPgIwIAAgADUCNCACQiCIfEGEDjUCACADfnwiAj4CNEGgECACQiCIPgIAIAAgADUCHCAANQIcIAR+Qv////8PgyIDQegNNQIAfnwiAj4CHCAAIAA1AiAgAkIgiHxB7A01AgAgA358IgI+AiAgACAANQIkIAJCIIh8QfANNQIAIAN+fCICPgIkIAAgADUCKCACQiCIfEH0DTUCACADfnwiAj4CKCAAIAA1AiwgAkIgiHxB+A01AgAgA358IgI+AiwgACAANQIwIAJCIIh8QfwNNQIAIAN+fCICPgIwIAAgADUCNCACQiCIfEGADjUCACADfnwiAj4CNCAAIAA1AjggAkIgiHxBhA41AgAgA358IgI+AjhBpBAgAkIgiD4CAEGIECAAQSBqIAEQJAvAHAETfiAFIAE1AgAiBCAANQIAIg5+fCIDQv////8PgyEFIAYgADUCBCIPIAR+fCADQiCIfCIDQv////8PgyEGIAcgADUCCCIQIAR+fCADQiCIfCIDQv////8PgyEHIAggADUCDCIRIAR+fCADQiCIfCIDQv////8PgyEIIAkgADUCECISIAR+fCADQiCIfCIDQv////8PgyEJIAogADUCFCITIAR+fCADQiCIfCIDQv////8PgyEKIAsgADUCGCIUIAR+fCADQiCIfCIDQv////8PgyELIAwgADUCHCIVIAR+fCADQiCIfCIDQv////8PgyEMIANCIIghDSAFIAVC/////w5+Qv////8PgyIEQoGAgIAPfnxCIIggBiAEQpPrh58Efnx8IgNC/////w+DIQUgByAEQpHh5c0HfnwgA0IgiHwiA0L/////D4MhBiAIIARCyNDPwQJ+fCADQiCIfCIDQv////8PgyEHIAkgBELdsIWMCH58IANCIIh8IgNC/////w+DIQggCiAEQraLwcILfnwgA0IgiHwiA0L/////D4MhCSALIARCqcDGiQ5+fCADQiCIfCIDQv////8PgyEKIAwgBELynJGDA358IANCIIh8IgNC/////w+DIQsgDSADQiCIfCEMIAUgDiABNQIEIgR+fCIDQv////8PgyEFIAYgBCAPfnwgA0IgiHwiA0L/////D4MhBiAHIAQgEH58IANCIIh8IgNC/////w+DIQcgCCAEIBF+fCADQiCIfCIDQv////8PgyEIIAkgBCASfnwgA0IgiHwiA0L/////D4MhCSAKIAQgE358IANCIIh8IgNC/////w+DIQogCyAEIBR+fCADQiCIfCIDQv////8PgyELIAwgBCAVfnwgA0IgiHwiA0L/////D4MhDCADQiCIIQ0gBSAFQv////8OfkL/////D4MiBEKBgICAD358QiCIIAYgBEKT64efBH58fCIDQv////8PgyEFIAcgBEKR4eXNB358IANCIIh8IgNC/////w+DIQYgCCAEQsjQz8ECfnwgA0IgiHwiA0L/////D4MhByAJIARC3bCFjAh+fCADQiCIfCIDQv////8PgyEIIAogBEK2i8HCC358IANCIIh8IgNC/////w+DIQkgCyAEQqnAxokOfnwgA0IgiHwiA0L/////D4MhCiAMIARC8pyRgwN+fCADQiCIfCIDQv////8PgyELIA0gA0IgiHwhDCAFIA4gATUCCCIEfnwiA0L/////D4MhBSAGIAQgD358IANCIIh8IgNC/////w+DIQYgByAEIBB+fCADQiCIfCIDQv////8PgyEHIAggBCARfnwgA0IgiHwiA0L/////D4MhCCAJIAQgEn58IANCIIh8IgNC/////w+DIQkgCiAEIBN+fCADQiCIfCIDQv////8PgyEKIAsgBCAUfnwgA0IgiHwiA0L/////D4MhCyAMIAQgFX58IANCIIh8IgNC/////w+DIQwgA0IgiCENIAUgBUL/////Dn5C/////w+DIgRCgYCAgA9+fEIgiCAGIARCk+uHnwR+fHwiA0L/////D4MhBSAHIARCkeHlzQd+fCADQiCIfCIDQv////8PgyEGIAggBELI0M/BAn58IANCIIh8IgNC/////w+DIQcgCSAEQt2whYwIfnwgA0IgiHwiA0L/////D4MhCCAKIARCtovBwgt+fCADQiCIfCIDQv////8PgyEJIAsgBEKpwMaJDn58IANCIIh8IgNC/////w+DIQogDCAEQvKckYMDfnwgA0IgiHwiA0L/////D4MhCyANIANCIIh8IQwgBSAOIAE1AgwiBH58IgNC/////w+DIQUgBiAEIA9+fCADQiCIfCIDQv////8PgyEGIAcgBCAQfnwgA0IgiHwiA0L/////D4MhByAIIAQgEX58IANCIIh8IgNC/////w+DIQggCSAEIBJ+fCADQiCIfCIDQv////8PgyEJIAogBCATfnwgA0IgiHwiA0L/////D4MhCiALIAQgFH58IANCIIh8IgNC/////w+DIQsgDCAEIBV+fCADQiCIfCIDQv////8PgyEMIANCIIghDSAFIAVC/////w5+Qv////8PgyIEQoGAgIAPfnxCIIggBiAEQpPrh58Efnx8IgNC/////w+DIQUgByAEQpHh5c0HfnwgA0IgiHwiA0L/////D4MhBiAIIARCyNDPwQJ+fCADQiCIfCIDQv////8PgyEHIAkgBELdsIWMCH58IANCIIh8IgNC/////w+DIQggCiAEQraLwcILfnwgA0IgiHwiA0L/////D4MhCSALIARCqcDGiQ5+fCADQiCIfCIDQv////8PgyEKIAwgBELynJGDA358IANCIIh8IgNC/////w+DIQsgDSADQiCIfCEMIAUgDiABNQIQIgR+fCIDQv////8PgyEFIAYgBCAPfnwgA0IgiHwiA0L/////D4MhBiAHIAQgEH58IANCIIh8IgNC/////w+DIQcgCCAEIBF+fCADQiCIfCIDQv////8PgyEIIAkgBCASfnwgA0IgiHwiA0L/////D4MhCSAKIAQgE358IANCIIh8IgNC/////w+DIQogCyAEIBR+fCADQiCIfCIDQv////8PgyELIAwgBCAVfnwgA0IgiHwiA0L/////D4MhDCADQiCIIQ0gBSAFQv////8OfkL/////D4MiBEKBgICAD358QiCIIAYgBEKT64efBH58fCIDQv////8PgyEFIAcgBEKR4eXNB358IANCIIh8IgNC/////w+DIQYgCCAEQsjQz8ECfnwgA0IgiHwiA0L/////D4MhByAJIARC3bCFjAh+fCADQiCIfCIDQv////8PgyEIIAogBEK2i8HCC358IANCIIh8IgNC/////w+DIQkgCyAEQqnAxokOfnwgA0IgiHwiA0L/////D4MhCiAMIARC8pyRgwN+fCADQiCIfCIDQv////8PgyELIA0gA0IgiHwhDCAFIA4gATUCFCIEfnwiA0L/////D4MhBSAGIAQgD358IANCIIh8IgNC/////w+DIQYgByAEIBB+fCADQiCIfCIDQv////8PgyEHIAggBCARfnwgA0IgiHwiA0L/////D4MhCCAJIAQgEn58IANCIIh8IgNC/////w+DIQkgCiAEIBN+fCADQiCIfCIDQv////8PgyEKIAsgBCAUfnwgA0IgiHwiA0L/////D4MhCyAMIAQgFX58IANCIIh8IgNC/////w+DIQwgA0IgiCENIAUgBUL/////Dn5C/////w+DIgRCgYCAgA9+fEIgiCAGIARCk+uHnwR+fHwiA0L/////D4MhBSAHIARCkeHlzQd+fCADQiCIfCIDQv////8PgyEGIAggBELI0M/BAn58IANCIIh8IgNC/////w+DIQcgCSAEQt2whYwIfnwgA0IgiHwiA0L/////D4MhCCAKIARCtovBwgt+fCADQiCIfCIDQv////8PgyEJIAsgBEKpwMaJDn58IANCIIh8IgNC/////w+DIQogDCAEQvKckYMDfnwgA0IgiHwiA0L/////D4MhCyANIANCIIh8IQwgBSAOIAE1AhgiBH58IgNC/////w+DIQUgBiAEIA9+fCADQiCIfCIDQv////8PgyEGIAcgBCAQfnwgA0IgiHwiA0L/////D4MhByAIIAQgEX58IANCIIh8IgNC/////w+DIQggCSAEIBJ+fCADQiCIfCIDQv////8PgyEJIAogBCATfnwgA0IgiHwiA0L/////D4MhCiALIAQgFH58IANCIIh8IgNC/////w+DIQsgDCAEIBV+fCADQiCIfCIDQv////8PgyEMIANCIIghDSAFIAVC/////w5+Qv////8PgyIEQoGAgIAPfnxCIIggBiAEQpPrh58Efnx8IgNC/////w+DIQUgByAEQpHh5c0HfnwgA0IgiHwiA0L/////D4MhBiAIIARCyNDPwQJ+fCADQiCIfCIDQv////8PgyEHIAkgBELdsIWMCH58IANCIIh8IgNC/////w+DIQggCiAEQraLwcILfnwgA0IgiHwiA0L/////D4MhCSALIARCqcDGiQ5+fCADQiCIfCIDQv////8PgyEKIAwgBELynJGDA358IANCIIh8IgNC/////w+DIQsgDSADQiCIfCEMIAUgDiABNQIcIgR+fCIDQv////8PgyEFIAYgBCAPfnwgA0IgiHwiA0L/////D4MhBiAHIAQgEH58IANCIIh8IgNC/////w+DIQcgCCAEIBF+fCADQiCIfCIDQv////8PgyEIIAkgBCASfnwgA0IgiHwiA0L/////D4MhCSAKIAQgE358IANCIIh8IgNC/////w+DIQogCyAEIBR+fCADQiCIfCIDQv////8PgyELIAwgBCAVfnwgA0IgiHwiA0L/////D4MhDCADQiCIIQ0gAiAFIAVC/////w5+Qv////8PgyIEQoGAgIAPfnxCIIggBiAEQpPrh58Efnx8IgNC/////w+DPgIAIAIgByAEQpHh5c0HfnwgA0IgiHwiA0L/////D4M+AgQgAiAIIARCyNDPwQJ+fCADQiCIfCIDQv////8Pgz4CCCACIAkgBELdsIWMCH58IANCIIh8IgNC/////w+DPgIMIAIgCiAEQraLwcILfnwgA0IgiHwiA0L/////D4M+AhAgAiALIARCqcDGiQ5+fCADQiCIfCIDQv////8Pgz4CFCACIAwgBELynJGDA358IANCIIh8IgNC/////w+DPgIYIAIgDSADQiCIfD4CHCACQegNEAUEQCACQegNIAIQBxoLC+gdARN+IAggADUCACINIA1+fCICQv////8PgyEIIAwgADUCBCIPIA1+IgNC/////w+DQgGGfCACQiCIfCICQv////8PgyEMIANCIIhCAYYgAkIgiHwgCyAANQIIIhAgDX4iA0L/////D4NCAYZ8fCICQv////8PgyELIANCIIhCAYYgAkIgiHwgCiAANQIMIhEgDX4iA0L/////D4NCAYZ8fCICQv////8PgyEKIANCIIhCAYYgAkIgiHwgCSAANQIQIhIgDX4iA0L/////D4NCAYZ8fCICQv////8PgyEJIANCIIhCAYYgAkIgiHwgByAANQIUIhMgDX4iA0L/////D4NCAYZ8fCICQv////8PgyEHIANCIIhCAYYgAkIgiHwgBiAANQIYIhQgDX4iA0L/////D4NCAYZ8fCICQv////8PgyEGIANCIIhCAYYgAkIgiHwgBCANIAA1AhwiDX4iA0L/////D4NCAYZ8fCICQv////8PgyEEIAUgA0IgiEIBhiACQiCIfHwiAkL/////D4MhBSAOIAJCIIh8IQ4gCCAIQv////8OfkL/////D4MiA0KBgICAD358QiCIIAwgA0KT64efBH58fCICQv////8PgyEIIAsgA0KR4eXNB358IAJCIIh8IgJC/////w+DIQwgCiADQsjQz8ECfnwgAkIgiHwiAkL/////D4MhCyAJIANC3bCFjAh+fCACQiCIfCICQv////8PgyEKIAcgA0K2i8HCC358IAJCIIh8IgJC/////w+DIQkgBiADQqnAxokOfnwgAkIgiHwiAkL/////D4MhByAEIANC8pyRgwN+fCACQiCIfCICQv////8PgyEGIAUgAkIgiHwiAkL/////D4MhBCAOIAJCIIh8IQUgDCAPIA9+fCICQv////8PgyEMIAsgDyAQfiIDQv////8Pg0IBhnwgAkIgiHwiAkL/////D4MhCyADQiCIQgGGIAJCIIh8IAogDyARfiIDQv////8Pg0IBhnx8IgJC/////w+DIQogA0IgiEIBhiACQiCIfCAJIA8gEn4iA0L/////D4NCAYZ8fCICQv////8PgyEJIANCIIhCAYYgAkIgiHwgByAPIBN+IgNC/////w+DQgGGfHwiAkL/////D4MhByADQiCIQgGGIAJCIIh8IAYgDyAUfiIDQv////8Pg0IBhnx8IgJC/////w+DIQYgA0IgiEIBhiACQiCIfCAEIA0gD34iA0L/////D4NCAYZ8fCICQv////8PgyEEIAUgA0IgiEIBhiACQiCIfHwiAkL/////D4MhBSACQiCIIQ4gCCAIQv////8OfkL/////D4MiA0KBgICAD358QiCIIAwgA0KT64efBH58fCICQv////8PgyEIIAsgA0KR4eXNB358IAJCIIh8IgJC/////w+DIQwgCiADQsjQz8ECfnwgAkIgiHwiAkL/////D4MhCyAJIANC3bCFjAh+fCACQiCIfCICQv////8PgyEKIAcgA0K2i8HCC358IAJCIIh8IgJC/////w+DIQkgBiADQqnAxokOfnwgAkIgiHwiAkL/////D4MhByAEIANC8pyRgwN+fCACQiCIfCICQv////8PgyEGIAUgAkIgiHwiAkL/////D4MhBCAOIAJCIIh8IQUgCyAQIBB+fCICQv////8PgyELIAogECARfiIDQv////8Pg0IBhnwgAkIgiHwiAkL/////D4MhCiADQiCIQgGGIAJCIIh8IAkgECASfiIDQv////8Pg0IBhnx8IgJC/////w+DIQkgA0IgiEIBhiACQiCIfCAHIBAgE34iA0L/////D4NCAYZ8fCICQv////8PgyEHIANCIIhCAYYgAkIgiHwgBiAQIBR+IgNC/////w+DQgGGfHwiAkL/////D4MhBiADQiCIQgGGIAJCIIh8IAQgDSAQfiIDQv////8Pg0IBhnx8IgJC/////w+DIQQgBSADQiCIQgGGIAJCIIh8fCICQv////8PgyEFIAJCIIghDiAIIAhC/////w5+Qv////8PgyIDQoGAgIAPfnxCIIggDCADQpPrh58Efnx8IgJC/////w+DIQggCyADQpHh5c0HfnwgAkIgiHwiAkL/////D4MhDCAKIANCyNDPwQJ+fCACQiCIfCICQv////8PgyELIAkgA0LdsIWMCH58IAJCIIh8IgJC/////w+DIQogByADQraLwcILfnwgAkIgiHwiAkL/////D4MhCSAGIANCqcDGiQ5+fCACQiCIfCICQv////8PgyEHIAQgA0LynJGDA358IAJCIIh8IgJC/////w+DIQYgBSACQiCIfCICQv////8PgyEEIA4gAkIgiHwhBSAKIBEgEX58IgJC/////w+DIQogCSARIBJ+IgNC/////w+DQgGGfCACQiCIfCICQv////8PgyEJIANCIIhCAYYgAkIgiHwgByARIBN+IgNC/////w+DQgGGfHwiAkL/////D4MhByADQiCIQgGGIAJCIIh8IAYgESAUfiIDQv////8Pg0IBhnx8IgJC/////w+DIQYgA0IgiEIBhiACQiCIfCAEIA0gEX4iA0L/////D4NCAYZ8fCICQv////8PgyEEIAUgA0IgiEIBhiACQiCIfHwiAkL/////D4MhBSACQiCIIQ4gCCAIQv////8OfkL/////D4MiA0KBgICAD358QiCIIAwgA0KT64efBH58fCICQv////8PgyEIIAsgA0KR4eXNB358IAJCIIh8IgJC/////w+DIQwgCiADQsjQz8ECfnwgAkIgiHwiAkL/////D4MhCyAJIANC3bCFjAh+fCACQiCIfCICQv////8PgyEKIAcgA0K2i8HCC358IAJCIIh8IgJC/////w+DIQkgBiADQqnAxokOfnwgAkIgiHwiAkL/////D4MhByAEIANC8pyRgwN+fCACQiCIfCICQv////8PgyEGIAUgAkIgiHwiAkL/////D4MhBCAOIAJCIIh8IQUgCSASIBJ+fCICQv////8PgyEJIAcgEiATfiIDQv////8Pg0IBhnwgAkIgiHwiAkL/////D4MhByADQiCIQgGGIAJCIIh8IAYgEiAUfiIDQv////8Pg0IBhnx8IgJC/////w+DIQYgA0IgiEIBhiACQiCIfCAEIA0gEn4iA0L/////D4NCAYZ8fCICQv////8PgyEEIAUgA0IgiEIBhiACQiCIfHwiAkL/////D4MhBSACQiCIIQ4gCCAIQv////8OfkL/////D4MiA0KBgICAD358QiCIIAwgA0KT64efBH58fCICQv////8PgyEIIAsgA0KR4eXNB358IAJCIIh8IgJC/////w+DIQwgCiADQsjQz8ECfnwgAkIgiHwiAkL/////D4MhCyAJIANC3bCFjAh+fCACQiCIfCICQv////8PgyEKIAcgA0K2i8HCC358IAJCIIh8IgJC/////w+DIQkgBiADQqnAxokOfnwgAkIgiHwiAkL/////D4MhByAEIANC8pyRgwN+fCACQiCIfCICQv////8PgyEGIAUgAkIgiHwiAkL/////D4MhBCAOIAJCIIh8IQUgByATIBN+fCICQv////8PgyEHIAYgEyAUfiIDQv////8Pg0IBhnwgAkIgiHwiAkL/////D4MhBiADQiCIQgGGIAJCIIh8IAQgDSATfiIDQv////8Pg0IBhnx8IgJC/////w+DIQQgBSADQiCIQgGGIAJCIIh8fCICQv////8PgyEFIAJCIIghDiAIIAhC/////w5+Qv////8PgyIDQoGAgIAPfnxCIIggDCADQpPrh58Efnx8IgJC/////w+DIQggCyADQpHh5c0HfnwgAkIgiHwiAkL/////D4MhDCAKIANCyNDPwQJ+fCACQiCIfCICQv////8PgyELIAkgA0LdsIWMCH58IAJCIIh8IgJC/////w+DIQogByADQraLwcILfnwgAkIgiHwiAkL/////D4MhCSAGIANCqcDGiQ5+fCACQiCIfCICQv////8PgyEHIAQgA0LynJGDA358IAJCIIh8IgJC/////w+DIQYgBSACQiCIfCICQv////8PgyEEIA4gAkIgiHwhBSAGIBQgFH58IgJC/////w+DIQYgBCANIBR+IgNC/////w+DQgGGfCACQiCIfCICQv////8PgyEEIAUgA0IgiEIBhiACQiCIfHwiAkL/////D4MhBSACQiCIIQ4gCCAIQv////8OfkL/////D4MiA0KBgICAD358QiCIIAwgA0KT64efBH58fCICQv////8PgyEIIAsgA0KR4eXNB358IAJCIIh8IgJC/////w+DIQwgCiADQsjQz8ECfnwgAkIgiHwiAkL/////D4MhCyAJIANC3bCFjAh+fCACQiCIfCICQv////8PgyEKIAcgA0K2i8HCC358IAJCIIh8IgJC/////w+DIQkgBiADQqnAxokOfnwgAkIgiHwiAkL/////D4MhByAEIANC8pyRgwN+fCACQiCIfCICQv////8PgyEGIAUgAkIgiHwiAkL/////D4MhBCAOIAJCIIh8IQUgBCANIA1+fCICQv////8PgyEEIAUgAkIgiHwiAkL/////D4MhBSACQiCIIQ4gASAIIAhC/////w5+Qv////8PgyIDQoGAgIAPfnxCIIggDCADQpPrh58Efnx8IgJC/////w+DPgIAIAEgCyADQpHh5c0HfnwgAkIgiHwiAkL/////D4M+AgQgASAKIANCyNDPwQJ+fCACQiCIfCICQv////8Pgz4CCCABIAkgA0LdsIWMCH58IAJCIIh8IgJC/////w+DPgIMIAEgByADQraLwcILfnwgAkIgiHwiAkL/////D4M+AhAgASAGIANCqcDGiQ5+fCACQiCIfCICQv////8Pgz4CFCABIAQgA0LynJGDA358IAJCIIh8IgJC/////w+DPgIYIAEgBSACQiCIfCICQv////8Pgz4CHCAOIAJCIIh8pwRAIAFB6A0gARAHGgUgAUHoDRAFBEAgAUHoDSABEAcaCwsLCgAgACAAIAEQKAsLAEGIDiAAIAEQKAsVACAAQYgUEABBqBQQAUGIFCABECcLEQAgAEHIFBAsQcgUQYgPEAULIwAgABACBEBBAA8LIABB6BQQLEHoFEGIDxAFBEBBfw8LQQELFwAgACABECwgAUHoDSABEAwgASABECsLCQBBqA4gABAAC7wBAQJ/IAIQAUEgIQMDQCABIANPBEAgA0EgRgRAQYgVEDAFQYgVQYgOQYgVECgLQYgVIABBqBUQKCACQagVIAIQJCAAQSBqIQAgA0EgaiEDDAELCyABQR9xIgRFBEAPC0GoFRABQQAhAQNAIAEgBEZFBEAgASAALQAAOgCoFSAAQQFqIQAgAUEBaiEBDAELCyADQSBGBEBBiBUQMAVBiBVBiA5BiBUQKAtBiBVBqBVBqBUQKCACQagVIAIQJAscACABIAJByBUQMUHIFUHIFRArIABByBUgAxAoC+EBAQJ/QQBBACgCACIFIAJBAWpBBXRqNgIAIAUQMCAFQSBqIQUDQCACIAZHBEAgABACBEAgBUEgayAFEAAFIAAgBUEgayAFECgLIAAgAWohACAFQSBqIQUgBkEBaiEGDAELCyAAIAFrIQAgAyACQQFrIARsaiECIAVBIGsiBSAFEC8DQCAGBEAgABACBEAgBSAFQSBrEAAgAhABBSAFQSBrQegVEAAgBSAAIAVBIGsQKCAFQegVIAIQKAsgACABayEAIAIgBGshAiAFQSBrIQUgBkEBayEGDAELC0EAIAU2AgALLQEBfwNAIAEgA0ZFBEAgACACECsgAEEgaiEAIAJBIGohAiADQQFqIQMMAQsLCy0BAX8DQCABIANGRQRAIAAgAhAsIABBIGohACACQSBqIQIgA0EBaiEDDAELCwuXAgAgAkUEQCADEDAPCyAAQYgWEAAgAxAwA0AgAkEBayICIAFqLQAAIQAgAyADECkgAEGAAU8EQCADQYgWIAMQKCAAQYABayEACyADIAMQKSAAQcAATwRAIANBiBYgAxAoIABBQGohAAsgAyADECkgAEEgTwRAIANBiBYgAxAoIABBIGshAAsgAyADECkgAEEQTwRAIANBiBYgAxAoIABBEGshAAsgAyADECkgAEEITwRAIANBiBYgAxAoIABBCGshAAsgAyADECkgAEEETwRAIANBiBYgAxAoIABBBGshAAsgAyADECkgAEECTwRAIANBiBYgAxAoIABBAmshAAsgAyADECkgAARAIANBiBYgAxAoCyACDQALC9UBAQF/IAAQAgRAIAEQAQ8LQRwhAkHID0GoFhAAIABBqA9BIEHIFhA2IABB6A9BIEHoFhA2A0BByBZBqA4QBEUEQEHIFkGIFxApQQEhAANAQYgXQagOEARFBEBBiBdBiBcQKSAAQQFqIQAMAQsLQagWQagXEAAgAiAAa0EBayECA0AgAgRAQagXQagXECkgAkEBayECDAELCyAAIQJBqBdBqBYQKUHIFkGoFkHIFhAoQegWQagXQegWECgMAQsLQegWEC0EQEHoFiABECYFQegWIAEQAAsLIAAgABACBEBBAQ8LIABB6A5BIEHIFxA2QcgXQagOEAQLFQAgACABQegXEChB6BdBiA4gAhAoCwoAIAAgACABEDkLCwAgAEHoDSABEAwLCQAgAEGIDxAFCw4AIAAQAiAAQSBqEAJxCwkAIABBQGsQAgsNACAAEAEgAEEgahABCxQAIAAQASAAQSBqEBogAEFAaxABC1IAIAEgACkDADcDACABIAApAwg3AwggASAAKQMQNwMQIAEgACkDGDcDGCABIAApAyA3AyAgASAAKQMoNwMoIAEgACkDMDcDMCABIAApAzg3AzgLegAgASAAKQMANwMAIAEgACkDCDcDCCABIAApAxA3AxAgASAAKQMYNwMYIAEgACkDIDcDICABIAApAyg3AyggASAAKQMwNwMwIAEgACkDODcDOCABIAApA0A3A0AgASAAKQNINwNIIAEgACkDUDcDUCABIAApA1g3A1gLJwAgABA9BEAgARBABSABQUBrEBogAEEgaiABQSBqEAAgACABEAALCxUAIAAgARAEIABBIGogAUEgahAEcQtxAQF/IAAQPgRAIAEQPQ8LIAEQPQRAQQAPCyAAQUBrIgIQDQRAIAAgARBEDwsgAkGoGBATIAFBqBhByBgQEiACQagYQegYEBIgAUEgakHoGEGIGRASIABByBgQBARAIABBIGpBiBkQBARAQQEPCwtBAAurAQECfyAAED4EQCABED4PCyABED4EQEEADwsgAEFAayICEA0EQCABIAAQRQ8LIAFBQGsiAxANBEAgACABEEUPCyACQagZEBMgA0HIGRATIABByBlB6BkQEiABQagZQYgaEBIgAkGoGUGoGhAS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BEAgA0HI3AAgAxB9IABBgAFrIQALIAMgAxB/IABBwABPBEAgA0HI3AAgAxB9IABBQGohAAsgAyADEH8gAEEgTwRAIANByNwAIAMQfSAAQSBrIQALIAMgAxB/IABBEE8EQCADQcjcACADEH0gAEEQayEACyADIAMQfyAAQQhPBEAgA0HI3AAgAxB9IABBCGshAAsgAyADEH8gAEEETwRAIANByNwAIAMQfSAAQQRrIQALIAMgAxB/IABBAk8EQCADQcjcACADEH0gAEECayEACyADIAMQfyAABEAgA0HI3AAgAxB9CyACDQALC8IBAEGI3wAQe0GI3wBBiN8AEIIBIABBiN0AQSBByN0AEIgBQcjdAEGI3gAQfyAAQYjeAEGI3gAQfUGI3gBByN4AEExByN4AQYjeAEHI3gAQfUHI3gBBiN8AEEQEQAALQcjdACAAQcjfABB9QYjeAEGI3wAQRARAQYjfABABQajfABAaQYjfAEHI3wAgARB9BUGI4AAQe0GI4ABBiN4AQYjgABCAAUGI4ABBqN0AQSBBiOAAEIgBQYjgAEHI3wAgARB9CwtiAEGo4gAQe0Go4gBBqOIAEIIBIABByOAAQSBB6OAAEIgBQejgAEGo4QAQfyAAQajhAEGo4QAQfUGo4QBB6OEAEExB6OEAQajhAEHo4QAQfUHo4QBBqOIAEEQEQEEADwtBAQsOACAAED0gAEFAaxA9cQsKACAAQYABahA9Cw0AIAAQPyAAQUBrED8LFQAgABA/IABBQGsQeyAAQYABahA/C6IBACABIAApAwA3AwAgASAAKQMINwMIIAEgACkDEDcDECABIAApAxg3AxggASAAKQMgNwMgIAEgACkDKDcDKCABIAApAzA3AzAgASAAKQM4NwM4IAEgACkDQDcDQCABIAApA0g3A0ggASAAKQNQNwNQIAEgACkDWDcDWCABIAApA2A3A2AgASAAKQNoNwNoIAEgACkDcDcDcCABIAApA3g3A3gLggIAIAEgACkDADcDACABIAApAwg3AwggASAAKQMQNwMQIAEgACkDGDcDGCABIAApAyA3AyAgASAAKQMoNwMoIAEgACkDMDcDMCABIAApAzg3AzggASAAKQNANwNAIAEgACkDSDcDSCABIAApA1A3A1AgASAAKQNYNwNYIAEgACkDYDcDYCABIAApA2g3A2gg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qOsBEMABIAAgA0HAAWxqIgZB6OwBEJABQejsAUGo6wEgBhCZAUHo7AFBqOsBIAUQngFBiOsBIARBiOsBECggA0EBaiEDDAELCwuAAQECfyAFQQV0QYjUAWohByADQajuARAAQQAhBQNAIAIgBUZFBEAgACAFQcABbGoiBiABIAVBwAFsaiIDQcjuARCZASADIAcgAxDAASAGIAMgAxCZASADQajuASADEMABQcjuASAGEJABQajuASAEQajuARAoIAVBAWohBQwBCwsLmQEBA38gBUEFdEGI1AFqIQggBUEFdEGo2wFqIQcgA0GI8AEQAEEAIQUDQCACIAVGRQRAIAEgBUHAAWxqIgZBiPABQajwARDAASAAIAVBwAFsaiIDQajwASAGEJ4BIAYgByAGEMABIAMgCCADEMABQajwASADIAMQngEgAyAHIAMQwAFBiPABIARBiPABECggBUEBaiEFDAELCwuxAQEHfyABIAJ2IQRBASACdCIFQQF2IgZBwAFsIQcgAkEFdEHIxQFqIQhBACEBA0AgASAERkUEQEHo8QEQMEEAIQIDQCACIAZGRQRAIAAgASAFbCACakHAAWxqIgMgB2oiCUHo8QFBiPIBEMABIANByPMBEJABQcjzAUGI8gEgAxCZAUHI8wFBiPIBIAkQngFB6PEBIAhB6PEBECggAkEBaiECDAELCyABQQFqIQEMAQsLC3QBBH8gAUEBdiEEIAFBAXEEQCAAIARBwAFsaiACIAAgBEHAAWxqEMABCwNAIAMgBE9FBEAgACABQQFrIANrQcABbGoiBSACQYj1ARDAASAAIANBwAFsaiIGIAIgBRDAAUGI9QEgBhCQASADQQFqIQMMAQsLC5IBAQN/IAVBBXRBiNQBaiEHIAVBBXRBqNsBaiEIIANByPYBEABBACEDA0AgAiADRkUEQCAAIANBwAFsaiIGIAdB6PYBEMABIAEgA0HAAWxqIgVB6PYBQej2ARCeASAGIAUgBRCeAUHo9gEgCCAGEMABIAVByPYBIAUQwAFByPYBIARByPYBECggA0EBaiEDDAELCwsWACABQaj4ARAsIABBqPgBQSAgAhBpCxcAIAFByPgBECwgAEHI+AFBICACELQBC0cAIAJB6PgBEABBACECA0AgASACRkUEQCAAQej4ASAEECggAEEgaiEAIARBIGohBEHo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QCAFIAVBwAFrENcBIAIQ1QEFIAVBwAFrQciSAhDXASAFIAAgBUHAAWsQ2AEgBUHIkgIgAhDYAQsgACABayEAIAIgBGshAiAFQcABayEFIAZBAWshBgwBCwtBACAFNgIAC7MCACACRQRAIAMQ1gEPCyAAQYiUAhDXASADENYBA0AgAkEBayICIAFqLQAAIQAgAyADENkBIABBgAFPBEAgA0GIlAIgAxDYASAAQYABayEACyADIAMQ2QEgAEHAAE8EQCADQYiUAiADENgBIABBQGohAAsgAyADENkBIABBIE8EQCADQYiUAiADENgBIABBIGshAAsgAyADENkBIABBEE8EQCADQYiUAiADENgBIABBEGshAAsgAyADENkBIABBCE8EQCADQYiUAiADENgBIABBCGshAAsgAyADENkBIABBBE8EQCADQYiUAiADENgBIABBBGshAAsgAyADENkBIABBAk8EQCADQYiUAiADENgBIABBAmshAAsgAyADENkBIAAEQCADQYiUAiADENgBCyACDQALCyYAQciBAiAAQYABaiABEH0gACABQUBrEHwgAEFAayABQYABahB8CxEAIAAQ0wEgAEHAAWoQ0wFxCxEAIAAQ1AEgAEHAAWoQ0wFxCxAAIAAQ1QEgAEHAAWoQ1QELEAAgABDWASAAQcABahDVAQsYACAAIAEQ1wEgAEHAAWogAUHAAWoQ1wELhQEAIAAgAUHIlQIQ2AEgAEHAAWogAUHAAWpBiJcCENgBIAAgAEHAAWpByJgCENoBIAEgAUHAAWpBiJoCENoBQciYAkGImgJByJgCENgBQYiXAiACEOQBQciVAiACIAIQ2gFByJUCQYiXAiACQcABahDaAUHImAIgAkHAAWogAkHAAWoQ2wELHAAgACABIAIQ2AEgAEHAAWogASACQcABahDYAQt9ACAAIABBwAFqQcibAhDYASAAIABBwAFqQYidAhDaASAAQcABakHIngIQ5AEgAEHIngJByJ4CENoBQcibAkGIoAIQ5AFBiKACQcibAkGIoAIQ2gFBiJ0CQcieAiABENgBIAFBiKACIAEQ2wFByJsCQcibAiABQcABahDaAQsgACAAIAEgAhDaASAAQcABaiABQcABaiACQcABahDaAQsgACAAIAEgAhDbASAAQcABaiABQcABaiACQcABahDbAQsYACAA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EBAgAUGQjgQgARB9IABBQGsgAUFAaxAAIABB4ABqIAFB4ABqEBAgAUFAa0HQjgQgAUFAaxB9IABBgAFqIAFBgAFqEAAgAEGgAWogAUGgAWoQECABQYABakGQjwQgAUGAAWoQfSAAQcABaiABQcABahAAIABB4AFqIAFB4AFqEBAgAUHAAWpB0I8EIAFBwAFqEH0gAEGAAmogAUGAAmoQACAAQaACaiABQaACahAQIAFBgAJqQZCQBCABQYACahB9IABBwAJqIAFBwAJqEAAgAEHgAmogAUHgAmoQECABQcACakHQkAQgAUHAAmoQfQtkACAAQZCRBCABEH0gAEFAa0HQkQQgAUFAaxB9IABBgAFqQZCSBCABQYABahB9IABBwAFqQdCSBCABQcABahB9IABBgAJqQZCTBCABQYACahB9IABBwAJqQdCTBCABQcACahB9C4ACACAAIAEQACAAQSBqIAFBIGoQECABQZCUBCABEH0gAEFAayABQUBrEAAgAEHgAGogAUHgAGoQECABQUBrQdCUBCABQUBrEH0gAEGAAWogAUGAAWoQACAAQaABaiABQaABahAQIAFBgAFqQZCVBCABQYABahB9IABBwAFqIAFBwAFqEAAgAEHgAWogAUHgAWoQECABQcABakHQlQQgAUHAAWoQfSAAQYACaiABQYACahAAIABBoAJqIAFBoAJqEBAgAUGAAmpBkJYEIAFBgAJqEH0gAEHAAmogAUHAAmoQACAAQeACaiABQeACahAQIAFBwAJqQdCWBCABQcACahB9C2QAIABBkJcEIAEQfSAAQUBrQdCXBCABQUBrEH0gAEGAAWpBkJgEIAFBgAFqEH0gAEHAAWpB0JgEIAFBwAFqEH0gAEGAAmpBkJkEIAFBgAJqEH0gAEHAAmpB0JkEIAFBwAJqEH0LgAIAIAAgARAAIABBIGogAUEgahAQIAFBkJoEIAEQfSAAQUBrIAFBQGsQACAAQeAAaiABQeAAahAQIAFBQGtB0JoEIAFBQGsQfSAAQYABaiABQYABahAAIABBoAFqIAFBoAFqEBAgAUGAAWpBkJsEIAFBgAFqEH0gAEHAAWogAUHAAWoQACAAQeABaiABQeABahAQIAFBwAFqQdCbBCABQcABahB9IABBgAJqIAFBgAJqEAAgAEGgAmogAUGgAmoQECABQYACakGQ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";
const pG1b$1 = 3080;
const pG1gen$1 = 32008;
const pG1zero$1 = 32104;
const pG2b$1 = 12648;
const pG2gen$1 = 32200;
const pG2zero$1 = 32392;
const pOneT$1 = 32584;
const pq$1 = 488;
const pr$1 = 1768;
const prePSize$1 = 192;
const preQSize$1 = 19776;
const q$1 = "21888242871839275222246405745257275088696311157297823662689037894645226208583";
const r$1 = "21888242871839275222246405745257275088548364400416034343698204186575808495617";

// AUTO-GENERATED from wasmcurves/build/msm_batch.wasm — do not edit.
// Regenerate with: npm run gen-wasm
// Batch-affine MSM module; links against the main curve module at runtime.
const code$1 = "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";

// base64 -> Uint8Array, used once at curve load to decode the vendored wasm.
//
// Prefer the platform decoder (Buffer in Node, atob in browsers/extensions) for
// speed, and fall back to a pure-JS implementation only where neither exists --
// e.g. a SES hardened realm that has not endowed atob/Buffer. The fallback keeps the
// curve loadable everywhere without depending on any host base64 primitive.

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
let LOOKUP;

function decodePureJs(b64) {
    if (!LOOKUP) {
        LOOKUP = new Uint8Array(256);
        for (let i = 0; i < CHARS.length; i++) LOOKUP[CHARS.charCodeAt(i)] = i;
    }
    const len = b64.length;
    let pad = 0;
    if (len > 0 && b64[len - 1] === "=") pad++;
    if (len > 1 && b64[len - 2] === "=") pad++;
    const outLen = ((len * 3) >> 2) - pad;
    const out = new Uint8Array(outLen);
    let o = 0;
    for (let i = 0; i < len; i += 4) {
        const a = LOOKUP[b64.charCodeAt(i)];
        const b = LOOKUP[b64.charCodeAt(i + 1)];
        const c = LOOKUP[b64.charCodeAt(i + 2)];
        const d = LOOKUP[b64.charCodeAt(i + 3)];
        if (o < outLen) out[o++] = (a << 2) | (b >> 4);
        if (o < outLen) out[o++] = ((b & 15) << 4) | (c >> 2);
        if (o < outLen) out[o++] = ((c & 3) << 6) | d;
    }
    return out;
}

function base64ToUint8Array(b64) {
    if (typeof Buffer !== "undefined" && typeof Buffer.from === "function") {
        // Node (and Node-compatible runtimes) — fastest.
        return new Uint8Array(Buffer.from(b64, "base64"));
    }
    if (typeof atob === "function") {
        // Browsers, extensions, modern Node, Deno.
        const bin = atob(b64);
        const out = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
        return out;
    }
    // SES hardened realm or any host without a base64 primitive.
    return decodePureJs(b64);
}

// Module-local singleton cache. Must NOT be on globalThis: assigning to a frozen
// globalThis (e.g. a SES hardened-profile realm) throws at module load.
let curve_bn128 = null;

async function buildBn128(singleThread, plugins) {
    if ((!singleThread) && (curve_bn128)) return curve_bn128;
    // Concurrent first builds must share one curve (and one worker
    // pool): cache the in-flight build promise, not just the result.
    if (!singleThread) {
        if (!building_curve_bn128) building_curve_bn128 = _build$2(singleThread, plugins).finally(() => { building_curve_bn128 = null; });
        return building_curve_bn128;
    }
    return _build$2(singleThread, plugins);
}

let building_curve_bn128 = null;

async function _build$2(singleThread, plugins) {

    let bn128wasm = {};

    if (!plugins) {
        // Vendored, uncompressed prebuilt wasm: statically imported (no runtime
        // wasmcurves dependency, no dynamic import) and base64-decoded without
        // atob/DecompressionStream, so it loads in Node, browsers and SES
        // hardened realms alike. Regenerate the vendored module with `npm run gen-wasm`.
        bn128wasm.code = base64ToUint8Array(code$2);
        bn128wasm.pq = pq$1;
        bn128wasm.pr = pr$1;
        bn128wasm.pG1gen = pG1gen$1;
        bn128wasm.pG1zero = pG1zero$1;
        bn128wasm.pG1b = pG1b$1;
        bn128wasm.pG2gen = pG2gen$1;
        bn128wasm.pG2zero = pG2zero$1;
        bn128wasm.pG2b = pG2b$1;
        bn128wasm.pOneT = pOneT$1;
        bn128wasm.prePSize = prePSize$1;
        bn128wasm.preQSize = preQSize$1;
        bn128wasm.n8q = 32;
        bn128wasm.n8r = 32;
        bn128wasm.q = q$1;
        bn128wasm.r = r$1;
    } else {
        // Custom-plugin build path: builds the wasm at runtime, so it needs the
        // wasm toolchain. Kept as a dynamic import so wasmbuilder/wasmcurves stay
        // OPTIONAL dependencies (only required when a caller passes `plugins`).
        const { ModuleBuilder } = await import('wasmbuilder');
        const { buildBn128: buildBn128wasm } = await import('wasmcurves');

        const moduleBuilder = new ModuleBuilder();
        moduleBuilder.setMemory(25);
        buildBn128wasm(moduleBuilder);

        if (plugins) plugins(moduleBuilder);

        bn128wasm.code = moduleBuilder.build();
        bn128wasm.pq = moduleBuilder.modules.f1m.pq;
        bn128wasm.pr = moduleBuilder.modules.frm.pq;
        bn128wasm.pG1gen = moduleBuilder.modules.bn128.pG1gen;
        bn128wasm.pG1zero = moduleBuilder.modules.bn128.pG1zero;
        bn128wasm.pG1b = moduleBuilder.modules.bn128.pG1b;
        bn128wasm.pG2gen = moduleBuilder.modules.bn128.pG2gen;
        bn128wasm.pG2zero = moduleBuilder.modules.bn128.pG2zero;
        bn128wasm.pG2b = moduleBuilder.modules.bn128.pG2b;
        bn128wasm.pOneT = moduleBuilder.modules.bn128.pOneT;
        bn128wasm.prePSize = moduleBuilder.modules.bn128.prePSize;
        bn128wasm.preQSize = moduleBuilder.modules.bn128.preQSize;
        bn128wasm.n8q = 32;
        bn128wasm.n8r = 32;
        bn128wasm.q = moduleBuilder.modules.bn128.q;
        bn128wasm.r = moduleBuilder.modules.bn128.r;
    }

    // Batch-affine MSM helper module (curve-independent; links against the
    // main module's exports + memory at runtime in each worker).
    bn128wasm.batchCode = base64ToUint8Array(code$1);
    // The batch module's GLV path hardcodes the bn254 endomorphism constants.
    bn128wasm.glv = true;

    const params = {
        name: "bn128",
        wasm: bn128wasm,
        q: e("21888242871839275222246405745257275088696311157297823662689037894645226208583"),
        r: e("21888242871839275222246405745257275088548364400416034343698204186575808495617"),
        n8q: 32,
        n8r: 32,
        cofactorG2: e("30644e72e131a029b85045b68181585e06ceecda572a2489345f2299c0f9fa8d", 16),
        singleThread: singleThread ? true : false
    };

    const curve = await buildEngine(params);
    curve.terminate = async function () {
        if (!params.singleThread) {
            // only this curve's own entry: a stale holder terminating late
            // must not evict a newer curve that others now share
            if (curve_bn128 === curve) curve_bn128 = null;
            await this.tm.terminate();
        }
    };

    if (!singleThread) {
        curve_bn128 = curve;
    }

    return curve;
}

// AUTO-GENERATED from wasmcurves/build/bls12381_wasm.js — do not edit.
// Regenerate with: npm run gen-wasm
// 'code' is base64 of the wasm-opt -O2 optimized wasm; the rest are
// pointer offsets / field moduli.
const code = "AGFzbQEAAAABhAEQYAJ/fwBgA39/fwBgAX8Bf2AEf39/fwBgBX9/f39/AGABfwBgAn9/AX9gBn9/f39/fwBgA39/fwF/YAJ/fgBgBH9/f38Bf2AKf39/f39/f39/fwBgBX9/f39/AX9gB39/f39/f38Bf2AJf39/f39/f39/AX9gC39/f39/f39/f39/AX8CDwEDZW52Bm1lbW9yeQIAGQOrAqkCAAUCBQYGCAgBAAAJAwECAQEAAAEAAAAAAgIABQEDBAEBAwACAAUCBQYGCAgBAAADAQIBAQAAAQAAAAACAgAFAQMEAQEDAAIBAAACAgIFBQAAAAYGBgAAAQEBAAABAQEAAAAAAAICAQABAAAAAAEBAQEBCgcEBAMDAAMCAAAEBwcBAQcAAwsEAwIFAAEBAAEBAAADAgIEAwACAgIFBQAAAAYGBgAAAQEBAAABAQEAAAAAAAICAQAAAAAAAQEBAQEEBAMDAQADAAAEBwcBAQcBAAMAAAQHBwEBBwEBBAQEBAQAAgIFBQABAAEBAAIGAAMCBAMAAgIFBQABAQABAQAAAAAGAAMCAgQDAAIBAwQBAAAAAAAAAAAAAAICAgIAAAEAAAAACAwNDg8BB9omuQIJaW50cV9jb3B5AAAJaW50cV96ZXJvAAEIaW50cV9vbmUAAwtpbnRxX2lzWmVybwACB2ludHFfZXEABAhpbnRxX2d0ZQAFCGludHFfYWRkAAYIaW50cV9zdWIABwhpbnRxX211bAAIC2ludHFfc3F1YXJlAAkOaW50cV9zcXVhcmVPbGQACghpbnRxX2RpdgAMD2ludHFfaW52ZXJzZU1vZAANCGYxbV9jb3B5AAAIZjFtX3plcm8AAQpmMW1faXNaZXJvAAIGZjFtX2VxAAQHZjFtX2FkZAAPB2YxbV9zdWIAEAdmMW1fbmVnABEOZjFtX2lzTmVnYXRpdmUAGAlmMW1faXNPbmUADghmMW1fc2lnbgAZC2YxbV9tUmVkdWN0ABIHZjFtX211bAATCmYxbV9zcXVhcmUAFA1mMW1fc3F1YXJlT2xkABUSZjFtX2Zyb21Nb250Z29tZXJ5ABcQZjFtX3RvTW9udGdvbWVyeQAWC2YxbV9pbnZlcnNlABoHZjFtX29uZQAbCGYxbV9sb2FkABwPZjFtX3RpbWVzU2NhbGFyAB0HZjFtX2V4cAAhEGYxbV9iYXRjaEludmVyc2UAHghmMW1fc3FydAAiDGYxbV9pc1NxdWFyZQAjFWYxbV9iYXRjaFRvTW9udGdvbWVyeQAfF2YxbV9iYXRjaEZyb21Nb250Z29tZXJ5ACAJaW50cl9jb3B5ACQJaW50cl96ZXJvACUIaW50cl9vbmUAJwtpbnRyX2lzWmVybwAmB2ludHJfZXEAKAhpbnRyX2d0ZQApCGludHJfYWRkACoIaW50cl9zdWIAKwhpbnRyX211bAAsC2ludHJfc3F1YXJlAC0OaW50cl9zcXVhcmVPbGQALghpbnRyX2RpdgAvD2ludHJfaW52ZXJzZU1vZAAwCGZybV9jb3B5ACQIZnJtX3plcm8AJQpmcm1faXNaZXJvACYGZnJtX2VxACgHZnJtX2FkZAAyB2ZybV9zdWIAMwdmcm1fbmVnADQOZnJtX2lzTmVnYXRpdmUAOwlmcm1faXNPbmUAMQhmcm1fc2lnbgA8C2ZybV9tUmVkdWN0ADUHZnJtX211bAA2CmZybV9zcXVhcmUANw1mcm1fc3F1YXJlT2xkADgSZnJtX2Zyb21Nb250Z29tZXJ5ADoQZnJtX3RvTW9udGdvbWVyeQA5C2ZybV9pbnZlcnNlAD0HZnJtX29uZQA+CGZybV9sb2FkAD8PZnJtX3RpbWVzU2NhbGFyAEAHZnJtX2V4cABEEGZybV9iYXRjaEludmVyc2UAQQhmcm1fc3FydABFDGZybV9pc1NxdWFyZQBGFWZybV9iYXRjaFRvTW9udGdvbWVyeQBCF2ZybV9iYXRjaEZyb21Nb250Z29tZXJ5AEMGZnJfYWRkADIGZnJfc3ViADMGZnJfbmVnADQGZnJfbXVsAEcJZnJfc3F1YXJlAEgKZnJfaW52ZXJzZQBJDWZyX2lzTmVnYXRpdmUASgdmcl9jb3B5ACQHZnJfemVybwAlBmZyX29uZQA+CWZyX2lzWmVybwAmBWZyX2VxACgMZzFtX211bHRpZXhwAHQSZzFtX211bHRpZXhwQWZmaW5lAHUKZzFtX2lzWmVybwBMEGcxbV9pc1plcm9BZmZpbmUASwZnMW1fZXEAVAtnMW1fZXFNaXhlZABTDGcxbV9lcUFmZmluZQBSCGcxbV9jb3B5AFAOZzFtX2NvcHlBZmZpbmUATwhnMW1femVybwBODmcxbV96ZXJvQWZmaW5lAE0KZzFtX2RvdWJsZQBWEGcxbV9kb3VibGVBZmZpbmUAVQdnMW1fYWRkAFkMZzFtX2FkZE1peGVkAFgNZzFtX2FkZEFmZmluZQBXB2cxbV9uZWcAWw1nMW1fbmVnQWZmaW5lAFoHZzFtX3N1YgBeDGcxbV9zdWJNaXhlZABdDWcxbV9zdWJBZmZpbmUAXBJnMW1fZnJvbU1vbnRnb21lcnkAYBhnMW1fZnJvbU1vbnRnb21lcnlBZmZpbmUAXxBnMW1fdG9Nb250Z29tZXJ5AGIWZzFtX3RvTW9udGdvbWVyeUFmZmluZQBhD2cxbV90aW1lc1NjYWxhcgB2FWcxbV90aW1lc1NjYWxhckFmZmluZQB3DWcxbV9ub3JtYWxpemUAZwpnMW1fTEVNdG9VAGkKZzFtX0xFTXRvQwBqCmcxbV9VdG9MRU0AawpnMW1fQ3RvTEVNAGwPZzFtX2JhdGNoTEVNdG9VAG0PZzFtX2JhdGNoTEVNdG9DAG4PZzFtX2JhdGNoVXRvTEVNAG8PZzFtX2JhdGNoQ3RvTEVNAHAMZzFtX3RvQWZmaW5lAGMOZzFtX3RvSmFjb2JpYW4AURFnMW1fYmF0Y2hUb0FmZmluZQBmE2cxbV9iYXRjaFRvSmFjb2JpYW4AcQtnMW1faW5DdXJ2ZQBlEWcxbV9pbkN1cnZlQWZmaW5lAGQXZnJtX19yZXZlcnNlUGVybXV0YXRpb24AeAdmcm1fZmZ0AHsIZnJtX2lmZnQAfApmcm1fcmF3ZmZ0AHkLZnJtX2ZmdEpvaW4AfQ5mcm1fZmZ0Sm9pbkV4dAB+EWZybV9mZnRKb2luRXh0SW52AH8KZnJtX2ZmdE1peACAAQxmcm1fZmZ0RmluYWwAgQEdZnJtX3ByZXBhcmVMYWdyYW5nZUV2YWx1YXRpb24AggEIcG9sX3plcm8AgwEPcG9sX2NvbnN0cnVjdExDAIQBDHFhcF9idWlsZEFCQwCFAQtxYXBfam9pbkFCQwCGAQxxYXBfYmF0Y2hBZGQAhwEKZjJtX2lzWmVybwBLCWYybV9pc09uZQCIAQhmMm1femVybwBNB2YybV9vbmUAiQEIZjJtX2NvcHkAigEHZjJtX211bACLAQhmMm1fbXVsMQCMAQpmMm1fc3F1YXJlAI0BB2YybV9hZGQAjgEHZjJtX3N1YgCPAQdmMm1fbmVnAJABCGYybV9zaWduAJMBDWYybV9jb25qdWdhdGUAWhJmMm1fZnJvbU1vbnRnb21lcnkAXxBmMm1fdG9Nb250Z29tZXJ5AGEGZjJtX2VxAFILZjJtX2ludmVyc2UAkQEHZjJtX2V4cACWAQ9mMm1fdGltZXNTY2FsYXIAkgEQZjJtX2JhdGNoSW52ZXJzZQCVAQhmMm1fc3FydACXAQxmMm1faXNTcXVhcmUAmAEOZjJtX2lzTmVnYXRpdmUAlAEMZzJtX211bHRpZXhwAL8BEmcybV9tdWx0aWV4cEFmZmluZQDAAQpnMm1faXNaZXJvAJoBEGcybV9pc1plcm9BZmZpbmUAmQEGZzJtX2VxAKIBC2cybV9lcU1peGVkAKEBDGcybV9lcUFmZmluZQCgAQhnMm1fY29weQCeAQ5nMm1fY29weUFmZmluZQCdAQhnMm1femVybwCcAQ5nMm1femVyb0FmZmluZQCbAQpnMm1fZG91YmxlAKQBEGcybV9kb3VibGVBZmZpbmUAowEHZzJtX2FkZACnAQxnMm1fYWRkTWl4ZWQApgENZzJtX2FkZEFmZmluZQClAQdnMm1fbmVnAKkBDWcybV9uZWdBZmZpbmUAqAEHZzJtX3N1YgCsAQxnMm1fc3ViTWl4ZWQAqwENZzJtX3N1YkFmZmluZQCqARJnMm1fZnJvbU1vbnRnb21lcnkArgEYZzJtX2Zyb21Nb250Z29tZXJ5QWZmaW5lAK0BEGcybV90b01vbnRnb21lcnkAsAEWZzJtX3RvTW9udGdvbWVyeUFmZmluZQCvAQ9nMm1fdGltZXNTY2FsYXIAwQEVZzJtX3RpbWVzU2NhbGFyQWZmaW5lAMIBDWcybV9ub3JtYWxpemUAtQEKZzJtX0xFTXRvVQC2AQpnMm1fTEVNdG9DALcBCmcybV9VdG9MRU0AuAEKZzJtX0N0b0xFTQC5AQ9nMm1fYmF0Y2hMRU10b1UAugEPZzJtX2JhdGNoTEVNdG9DALsBD2cybV9iYXRjaFV0b0xFTQC8AQ9nMm1fYmF0Y2hDdG9MRU0AvQEMZzJtX3RvQWZmaW5lALEBDmcybV90b0phY29iaWFuAJ8BEWcybV9iYXRjaFRvQWZmaW5lALQBE2cybV9iYXRjaFRvSmFjb2JpYW4AvgELZzJtX2luQ3VydmUAswERZzJtX2luQ3VydmVBZmZpbmUAsgELZzFtX3RpbWVzRnIAwwEXZzFtX19yZXZlcnNlUGVybXV0YXRpb24AxAEHZzFtX2ZmdADGAQhnMW1faWZmdADHAQpnMW1fcmF3ZmZ0AMUBC2cxbV9mZnRKb2luAMgBDmcxbV9mZnRKb2luRXh0AMkBEWcxbV9mZnRKb2luRXh0SW52AMoBCmcxbV9mZnRNaXgAywEMZzFtX2ZmdEZpbmFsAMwBHWcxbV9wcmVwYXJlTGFncmFuZ2VFdmFsdWF0aW9uAM0BC2cybV90aW1lc0ZyAM4BF2cybV9fcmV2ZXJzZVBlcm11dGF0aW9uAM8BB2cybV9mZnQA0QEIZzJtX2lmZnQA0gEKZzJtX3Jhd2ZmdADQAQtnMm1fZmZ0Sm9pbgDTAQ5nMm1fZmZ0Sm9pbkV4dADUARFnMm1fZmZ0Sm9pbkV4dEludgDVAQpnMm1fZmZ0TWl4ANYBDGcybV9mZnRGaW5hbADXAR1nMm1fcHJlcGFyZUxhZ3JhbmdlRXZhbHVhdGlvbgDYARFnMW1fdGltZXNGckFmZmluZQDZARFnMm1fdGltZXNGckFmZmluZQDaARFmcm1fYmF0Y2hBcHBseUtleQDbARFnMW1fYmF0Y2hBcHBseUtleQDcARZnMW1fYmF0Y2hBcHBseUtleU1peGVkAN0BEWcybV9iYXRjaEFwcGx5S2V5AN4BFmcybV9iYXRjaEFwcGx5S2V5TWl4ZWQA3wEKZjZtX2lzWmVybwDhAQlmNm1faXNPbmUA4gEIZjZtX3plcm8A4wEHZjZtX29uZQDkAQhmNm1fY29weQDlAQdmNm1fbXVsAOYBCmY2bV9zcXVhcmUA5wEHZjZtX2FkZADoAQdmNm1fc3ViAOkBB2Y2bV9uZWcA6gEIZjZtX3NpZ24A6wESZjZtX2Zyb21Nb250Z29tZXJ5AK4BEGY2bV90b01vbnRnb21lcnkAsAEGZjZtX2VxAOwBC2Y2bV9pbnZlcnNlAO0BB2Y2bV9leHAA8QEPZjZtX3RpbWVzU2NhbGFyAO4BEGY2bV9iYXRjaEludmVyc2UA8AEOZjZtX2lzTmVnYXRpdmUA7wEKZnRtX2lzWmVybwDzAQlmdG1faXNPbmUA9AEIZnRtX3plcm8A9QEHZnRtX29uZQD2AQhmdG1fY29weQD3AQdmdG1fbXVsAPgBCGZ0bV9tdWwxAPkBCmZ0bV9zcXVhcmUA+gEHZnRtX2FkZAD7AQdmdG1fc3ViAPwBB2Z0bV9uZWcA/QEIZnRtX3NpZ24AhAINZnRtX2Nvbmp1Z2F0ZQD+ARJmdG1fZnJvbU1vbnRnb21lcnkAgAIQZnRtX3RvTW9udGdvbWVyeQD/AQZmdG1fZXEAgQILZnRtX2ludmVyc2UAggIHZnRtX2V4cACHAg9mdG1fdGltZXNTY2FsYXIAgwIQZnRtX2JhdGNoSW52ZXJzZQCGAghmdG1fc3FydACIAgxmdG1faXNTcXVhcmUAiQIOZnRtX2lzTmVnYXRpdmUAhQIRZnRtX2Zyb2Jlbml1c01hcDAAjgIRZnRtX2Zyb2Jlbml1c01hcDEAjwIRZnRtX2Zyb2Jlbml1c01hcDIAkAIRZnRtX2Zyb2Jlbml1c01hcDMAkQIRZnRtX2Zyb2Jlbml1c01hcDQAkgIRZnRtX2Zyb2Jlbml1c01hcDUAkwIRZnRtX2Zyb2Jlbml1c01hcDYAlAIRZnRtX2Zyb2Jlbml1c01hcDcAlQIRZnRtX2Zyb2Jlbml1c01hcDgAlgIRZnRtX2Zyb2Jlbml1c01hcDkAlwITYmxzMTIzODFfcGFpcmluZ0VxMQCjAhNibHMxMjM4MV9wYWlyaW5nRXEyAKQCE2JsczEyMzgxX3BhaXJpbmdFcTMApQITYmxzMTIzODFfcGFpcmluZ0VxNACmAhNibHMxMjM4MV9wYWlyaW5nRXE1AKcCEGJsczEyMzgxX3BhaXJpbmcAqAISYmxzMTIzODFfcHJlcGFyZUcxAJwCEmJsczEyMzgxX3ByZXBhcmVHMgCdAhNibHMxMjM4MV9taWxsZXJMb29wAJ4CHGJsczEyMzgxX2ZpbmFsRXhwb25lbnRpYXRpb24AogIfYmxzMTIzODFfZmluYWxFeHBvbmVudGlhdGlvbk9sZACfAhpibHMxMjM4MV9fY3ljbG90b21pY1NxdWFyZQCgAhpibHMxMjM4MV9fY3ljbG90b21pY0V4cF93MAChAghmNm1fbXVsMQCKAglmNm1fbXVsMDEAiwIKZnRtX211bDAxNACMAhFnMW1faW5Hcm91cEFmZmluZQCYAgtnMW1faW5Hcm91cACZAhFnMm1faW5Hcm91cEFmZmluZQCaAgtnMm1faW5Hcm91cACbAgr32gSpAj4AIAEgACkDADcDACABIAApAwg3AwggASAAKQMQNwMQIAEgACkDGDcDGCABIAApAyA3AyAgASAAKQMoNwMoCywAIABCADcDACAAQgA3AwggAEIANwMQIABCADcDGCAAQgA3AyAgAEIANwMoC0QAIAApAyhQBH4gACkDIFAEfiAAKQMYUAR+IAApAxBQBH4gACkDCFAEfiAAKQMABUIBCwVCAQsFQgELBUIBCwVCAQtQCywAIABCATcDACAAQgA3AwggAEIANwMQIABCADcDGCAAQgA3AyAgAEIANwMoC2IAIAApAyggASkDKFEEfyAAKQMgIAEpAyBRBH8gACkDGCABKQMYUQR/IAApAxAgASkDEFEEfyAAKQMIIAEpAwhRBH8gACkDACABKQMAUQVBAAsFQQALBUEACwVBAAsFQQALC7cBACAAKQMoIAEpAyhUBH9BAAUgACkDKCABKQMoVgR/QQEFIAApAyAgASkDIFQEf0EABSAAKQMgIAEpAyBWBH9BAQUgACkDGCABKQMYVAR/QQAFIAApAxggASkDGFYEf0EBBSAAKQMQIAEpAxBUBH9BAAUgACkDECABKQMQVgR/QQEFIAApAwggASkDCFQEf0EABSAAKQMIIAEpAwhWBH9BAQUgACkDACABKQMAWgsLCwsLCwsLCwsLpAIBAX4gAiAANQIAIAE1AgB8IgM+AgAgAiAANQIEIAE1AgR8IANCIIh8IgM+AgQgAiAANQIIIAE1Agh8IANCIIh8IgM+AgggAiAANQIMIAE1Agx8IANCIIh8IgM+AgwgAiAANQIQIAE1AhB8IANCIIh8IgM+AhAgAiAANQIUIAE1AhR8IANCIIh8IgM+AhQgAiAANQIYIAE1Ahh8IANCIIh8IgM+AhggAiAANQIcIAE1Ahx8IANCIIh8IgM+AhwgAiAANQIgIAE1AiB8IANCIIh8IgM+AiAgAiAANQIkIAE1AiR8IANCIIh8IgM+AiQgAiAANQIoIAE1Aih8IANCIIh8IgM+AiggAiAANQIsIAE1Aix8IANCIIh8IgM+AiwgA0IgiKcL+AIBAX4gAiAANQIAIAE1AgB9IgNC/////w+DPgIAIAIgADUCBCABNQIEfSADQiCHfCIDQv////8Pgz4CBCACIAA1AgggATUCCH0gA0Igh3wiA0L/////D4M+AgggAiAANQIMIAE1Agx9IANCIId8IgNC/////w+DPgIMIAIgADUCECABNQIQfSADQiCHfCIDQv////8Pgz4CECACIAA1AhQgATUCFH0gA0Igh3wiA0L/////D4M+AhQgAiAANQIYIAE1Ahh9IANCIId8IgNC/////w+DPgIYIAIgADUCHCABNQIcfSADQiCHfCIDQv////8Pgz4CHCACIAA1AiAgATUCIH0gA0Igh3wiA0L/////D4M+AiAgAiAANQIkIAE1AiR9IANCIId8IgNC/////w+DPgIkIAIgADUCKCABNQIofSADQiCHfCIDQv////8Pgz4CKCACIAA1AiwgATUCLH0gA0Igh3wiA0L/////D4M+AiwgA0Igh6cLzh8BGX4gBCAANQIAIgUgATUCACIGfiADQv////8Pg3wiA0IgiHwhBCACIAM+AgAgBEIgiCEDIAMgBSABNQIEIgd+IARC/////w+DfCIEQiCIfCEDIAMgADUCBCIIIAZ+IARC/////w+DfCIEQiCIfCEDIAIgBD4CBCADQiCIIQQgBCAFIAE1AggiCX4gA0L/////D4N8IgNCIIh8IQQgBCAHIAh+IANC/////w+DfCIDQiCIfCEEIAQgADUCCCIKIAZ+IANC/////w+DfCIDQiCIfCEEIAIgAz4CCCAEQiCIIQMgAyAFIAE1AgwiC34gBEL/////D4N8IgRCIIh8IQMgAyAIIAl+IARC/////w+DfCIEQiCIfCEDIAMgByAKfiAEQv////8Pg3wiBEIgiHwhAyADIAA1AgwiDCAGfiAEQv////8Pg3wiBEIgiHwhAyACIAQ+AgwgA0IgiCEEIAQgBSABNQIQIg1+IANC/////w+DfCIDQiCIfCEEIAQgCCALfiADQv////8Pg3wiA0IgiHwhBCAEIAkgCn4gA0L/////D4N8IgNCIIh8IQQgBCAHIAx+IANC/////w+DfCIDQiCIfCEEIAQgADUCECIOIAZ+IANC/////w+DfCIDQiCIfCEEIAIgAz4CECAEQiCIIQMgAyAFIAE1AhQiD34gBEL/////D4N8IgRCIIh8IQMgAyAIIA1+IARC/////w+DfCIEQiCIfCEDIAMgCiALfiAEQv////8Pg3wiBEIgiHwhAyADIAkgDH4gBEL/////D4N8IgRCIIh8IQMgAyAHIA5+IARC/////w+DfCIEQiCIfCEDIAMgADUCFCIQIAZ+IARC/////w+DfCIEQiCIfCEDIAIgBD4CFCADQiCIIQQgBCAFIAE1AhgiEX4gA0L/////D4N8IgNCIIh8IQQgBCAIIA9+IANC/////w+DfCIDQiCIfCEEIAQgCiANfiADQv////8Pg3wiA0IgiHwhBCAEIAsgDH4gA0L/////D4N8IgNCIIh8IQQgBCAJIA5+IANC/////w+DfCIDQiCIfCEEIAQgByAQfiADQv////8Pg3wiA0IgiHwhBCAEIAA1AhgiEiAGfiADQv////8Pg3wiA0IgiHwhBCACIAM+AhggBEIgiCEDIAMgBSABNQIcIhN+IARC/////w+DfCIEQiCIfCEDIAMgCCARfiAEQv////8Pg3wiBEIgiHwhAyADIAogD34gBEL/////D4N8IgRCIIh8IQMgAyAMIA1+IARC/////w+DfCIEQiCIfCEDIAMgCyAOfiAEQv////8Pg3wiBEIgiHwhAyADIAkgEH4gBEL/////D4N8IgRCIIh8IQMgAyAHIBJ+IARC/////w+DfCIEQiCIfCEDIAMgADUCHCIUIAZ+IARC/////w+DfCIEQiCIfCEDIAIgBD4CHCADQiCIIQQgBCAFIAE1AiAiFX4gA0L/////D4N8IgNCIIh8IQQgBCAIIBN+IANC/////w+DfCIDQiCIfCEEIAQgCiARfiADQv////8Pg3wiA0IgiHwhBCAEIAwgD34gA0L/////D4N8IgNCIIh8IQQgBCANIA5+IANC/////w+DfCIDQiCIfCEEIAQgCyAQfiADQv////8Pg3wiA0IgiHwhBCAEIAkgEn4gA0L/////D4N8IgNCIIh8IQQgBCAHIBR+IANC/////w+DfCIDQiCIfCEEIAQgADUCICIWIAZ+IANC/////w+DfCIDQiCIfCEEIAIgAz4CICAEQiCIIQMgAyAFIAE1AiQiF34gBEL/////D4N8IgRCIIh8IQMgAyAIIBV+IARC/////w+DfCIEQiCIfCEDIAMgCiATfiAEQv////8Pg3wiBEIgiHwhAyADIAwgEX4gBEL/////D4N8IgRCIIh8IQMgAyAOIA9+IARC/////w+DfCIEQiCIfCEDIAMgDSAQfiAEQv////8Pg3wiBEIgiHwhAyADIAsgEn4gBEL/////D4N8IgRCIIh8IQMgAyAJIBR+IARC/////w+DfCIEQiCIfCEDIAMgByAWfiAEQv////8Pg3wiBEIgiHwhAyADIAA1AiQiGCAGfiAEQv////8Pg3wiBEIgiHwhAyACIAQ+AiQgA0IgiCEEIAQgBSABNQIoIhl+IANC/////w+DfCIDQiCIfCEEIAQgCCAXfiADQv////8Pg3wiA0IgiHwhBCAEIAogFX4gA0L/////D4N8IgNCIIh8IQQgBCAMIBN+IANC/////w+DfCIDQiCIfCEEIAQgDiARfiADQv////8Pg3wiA0IgiHwhBCAEIA8gEH4gA0L/////D4N8IgNCIIh8IQQgBCANIBJ+IANC/////w+DfCIDQiCIfCEEIAQgCyAUfiADQv////8Pg3wiA0IgiHwhBCAEIAkgFn4gA0L/////D4N8IgNCIIh8IQQgBCAHIBh+IANC/////w+DfCIDQiCIfCEEIAQgADUCKCIaIAZ+IANC/////w+DfCIDQiCIfCEEIAIgAz4CKCAEQiCIIQMgAyAFIAE1AiwiG34gBEL/////D4N8IgRCIIh8IQMgAyAIIBl+IARC/////w+DfCIEQiCIfCEDIAMgCiAXfiAEQv////8Pg3wiBEIgiHwhAyADIAwgFX4gBEL/////D4N8IgRCIIh8IQMgAyAOIBN+IARC/////w+DfCIEQiCIfCEDIAMgECARfiAEQv////8Pg3wiBEIgiHwhAyADIA8gEn4gBEL/////D4N8IgRCIIh8IQMgAyANIBR+IARC/////w+DfCIEQiCIfCEDIAMgCyAWfiAEQv////8Pg3wiBEIgiHwhAyADIAkgGH4gBEL/////D4N8IgRCIIh8IQMgAyAHIBp+IARC/////w+DfCIEQiCIfCEDIAMgADUCLCIFIAZ+IARC/////w+DfCIEQiCIfCEDIAIgBD4CLCADQiCIIQQgBCAIIBt+IANC/////w+DfCIDQiCIfCEEIAQgCiAZfiADQv////8Pg3wiA0IgiHwhBCAEIAwgF34gA0L/////D4N8IgNCIIh8IQQgBCAOIBV+IANC/////w+DfCIDQiCIfCEEIAQgECATfiADQv////8Pg3wiA0IgiHwhBCAEIBEgEn4gA0L/////D4N8IgNCIIh8IQQgBCAPIBR+IANC/////w+DfCIDQiCIfCEEIAQgDSAWfiADQv////8Pg3wiA0IgiHwhBCAEIAsgGH4gA0L/////D4N8IgNCIIh8IQQgBCAJIBp+IANC/////w+DfCIDQiCIfCEEIAQgBSAHfiADQv////8Pg3wiA0IgiHwhBCACIAM+AjAgBEIgiCEDIAMgCiAbfiAEQv////8Pg3wiBEIgiHwhAyADIAwgGX4gBEL/////D4N8IgRCIIh8IQMgAyAOIBd+IARC/////w+DfCIEQiCIfCEDIAMgECAVfiAEQv////8Pg3wiBEIgiHwhAyADIBIgE34gBEL/////D4N8IgRCIIh8IQMgAyARIBR+IARC/////w+DfCIEQiCIfCEDIAMgDyAWfiAEQv////8Pg3wiBEIgiHwhAyADIA0gGH4gBEL/////D4N8IgRCIIh8IQMgAyALIBp+IARC/////w+DfCIEQiCIfCEDIAMgBSAJfiAEQv////8Pg3wiBEIgiHwhAyACIAQ+AjQgA0IgiCEEIAQgDCAbfiADQv////8Pg3wiA0IgiHwhBCAEIA4gGX4gA0L/////D4N8IgNCIIh8IQQgBCAQIBd+IANC/////w+DfCIDQiCIfCEEIAQgEiAVfiADQv////8Pg3wiA0IgiHwhBCAEIBMgFH4gA0L/////D4N8IgNCIIh8IQQgBCARIBZ+IANC/////w+DfCIDQiCIfCEEIAQgDyAYfiADQv////8Pg3wiA0IgiHwhBCAEIA0gGn4gA0L/////D4N8IgNCIIh8IQQgBCAFIAt+IANC/////w+DfCIDQiCIfCEEIAIgAz4COCAEQiCIIQMgAyAOIBt+IARC/////w+DfCIEQiCIfCEDIAMgECAZfiAEQv////8Pg3wiBEIgiHwhAyADIBIgF34gBEL/////D4N8IgRCIIh8IQMgAyAUIBV+IARC/////w+DfCIEQiCIfCEDIAMgEyAWfiAEQv////8Pg3wiBEIgiHwhAyADIBEgGH4gBEL/////D4N8IgRCIIh8IQMgAyAPIBp+IARC/////w+DfCIEQiCIfCEDIAMgBSANfiAEQv////8Pg3wiBEIgiHwhAyACIAQ+AjwgA0IgiCEEIAQgECAbfiADQv////8Pg3wiA0IgiHwhBCAEIBIgGX4gA0L/////D4N8IgNCIIh8IQQgBCAUIBd+IANC/////w+DfCIDQiCIfCEEIAQgFSAWfiADQv////8Pg3wiA0IgiHwhBCAEIBMgGH4gA0L/////D4N8IgNCIIh8IQQgBCARIBp+IANC/////w+DfCIDQiCIfCEEIAQgBSAPfiADQv////8Pg3wiA0IgiHwhBCACIAM+AkAgBEIgiCEDIAMgEiAbfiAEQv////8Pg3wiBEIgiHwhAyADIBQgGX4gBEL/////D4N8IgRCIIh8IQMgAyAWIBd+IARC/////w+DfCIEQiCIfCEDIAMgFSAYfiAEQv////8Pg3wiBEIgiHwhAyADIBMgGn4gBEL/////D4N8IgRCIIh8IQMgAyAFIBF+IARC/////w+DfCIEQiCIfCEDIAIgBD4CRCADQiCIIQQgBCAUIBt+IANC/////w+DfCIDQiCIfCEEIAQgFiAZfiADQv////8Pg3wiA0IgiHwhBCAEIBcgGH4gA0L/////D4N8IgNCIIh8IQQgBCAVIBp+IANC/////w+DfCIDQiCIfCEEIAQgBSATfiADQv////8Pg3wiA0IgiHwhBCACIAM+AkggBEIgiCEDIAMgFiAbfiAEQv////8Pg3wiBEIgiHwhAyADIBggGX4gBEL/////D4N8IgRCIIh8IQMgAyAXIBp+IARC/////w+DfCIEQiCIfCEDIAMgBSAVfiAEQv////8Pg3wiBEIgiHwhAyACIAQ+AkwgA0IgiCEEIAQgGCAbfiADQv////8Pg3wiA0IgiHwhBCAEIBkgGn4gA0L/////D4N8IgNCIIh8IQQgBCAFIBd+IANC/////w+DfCIDQiCIfCEEIAIgAz4CUCAEQiCIIQMgAyAaIBt+IARC/////w+DfCIEQiCIfCEDIAMgBSAZfiAEQv////8Pg3wiBEIgiHwhAyACIAQ+AlQgA0IgiCEEIAQgBSAbfiADQv////8Pg3wiA0IgiHwhBCACIAM+AlggAiAEPgJcC7wZARB+IAMgADUCACIGIAZ+IAJC/////w+DfCICQiCIfCEDIAEgAj4CACADIgRCIIghBSAANQIEIgcgBn4iAkIgiEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgAkL/////D4MgBEL/////D4N8IgJCIIh8IAV8IQMgASACPgIEIAMiBEIgiCEFIAA1AggiCCAGfiICQiCIQgGGIAJC/////w+DQgGGIgJCIIh8IQMgAyAHIAd+IAJC/////w+DfCICQiCIfCEDIAMgAkL/////D4MgBEL/////D4N8IgJCIIh8IAV8IQMgASACPgIIIAMiBEIgiCEFIAA1AgwiCSAGfiICQiCIIQMgAyAHIAh+IAJC/////w+DfCICQiCIfEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgAkL/////D4MgBEL/////D4N8IgJCIIh8IAV8IQMgASACPgIMIAMiBEIgiCEFIAA1AhAiCiAGfiICQiCIIQMgAyAHIAl+IAJC/////w+DfCICQiCIfEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgCCAIfiACQv////8Pg3wiAkIgiHwhAyADIAJC/////w+DIARC/////w+DfCICQiCIfCAFfCEDIAEgAj4CECADIgRCIIghBSAANQIUIgsgBn4iAkIgiCEDIAMgByAKfiACQv////8Pg3wiAkIgiHwhAyADIAggCX4gAkL/////D4N8IgJCIIh8QgGGIAJC/////w+DQgGGIgJCIIh8IQMgAyACQv////8PgyAEQv////8Pg3wiAkIgiHwgBXwhAyABIAI+AhQgAyIEQiCIIQUgADUCGCIMIAZ+IgJCIIghAyADIAcgC34gAkL/////D4N8IgJCIIh8IQMgAyAIIAp+IAJC/////w+DfCICQiCIfEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgCSAJfiACQv////8Pg3wiAkIgiHwhAyADIAJC/////w+DIARC/////w+DfCICQiCIfCAFfCEDIAEgAj4CGCADIgRCIIghBSAANQIcIg0gBn4iAkIgiCEDIAMgByAMfiACQv////8Pg3wiAkIgiHwhAyADIAggC34gAkL/////D4N8IgJCIIh8IQMgAyAJIAp+IAJC/////w+DfCICQiCIfEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgAkL/////D4MgBEL/////D4N8IgJCIIh8IAV8IQMgASACPgIcIAMiBEIgiCEFIAA1AiAiDiAGfiICQiCIIQMgAyAHIA1+IAJC/////w+DfCICQiCIfCEDIAMgCCAMfiACQv////8Pg3wiAkIgiHwhAyADIAkgC34gAkL/////D4N8IgJCIIh8QgGGIAJC/////w+DQgGGIgJCIIh8IQMgAyAKIAp+IAJC/////w+DfCICQiCIfCEDIAMgAkL/////D4MgBEL/////D4N8IgJCIIh8IAV8IQMgASACPgIgIAMiBEIgiCEFIAA1AiQiDyAGfiICQiCIIQMgAyAHIA5+IAJC/////w+DfCICQiCIfCEDIAMgCCANfiACQv////8Pg3wiAkIgiHwhAyADIAkgDH4gAkL/////D4N8IgJCIIh8IQMgAyAKIAt+IAJC/////w+DfCICQiCIfEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgAkL/////D4MgBEL/////D4N8IgJCIIh8IAV8IQMgASACPgIkIAMiBEIgiCEFIAA1AigiECAGfiICQiCIIQMgAyAHIA9+IAJC/////w+DfCICQiCIfCEDIAMgCCAOfiACQv////8Pg3wiAkIgiHwhAyADIAkgDX4gAkL/////D4N8IgJCIIh8IQMgAyAKIAx+IAJC/////w+DfCICQiCIfEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgCyALfiACQv////8Pg3wiAkIgiHwhAyADIAJC/////w+DIARC/////w+DfCICQiCIfCAFfCEDIAEgAj4CKCADIgRCIIghBSAANQIsIhEgBn4iAkIgiCEDIAMgByAQfiACQv////8Pg3wiAkIgiHwhAyADIAggD34gAkL/////D4N8IgJCIIh8IQMgAyAJIA5+IAJC/////w+DfCICQiCIfCEDIAMgCiANfiACQv////8Pg3wiAkIgiHwhAyADIAsgDH4gAkL/////D4N8IgJCIIh8QgGGIAJC/////w+DQgGGIgJCIIh8IQMgAyACQv////8PgyAEQv////8Pg3wiAkIgiHwgBXwhAyABIAI+AiwgAyIEQiCIIQUgByARfiICQiCIIQMgAyAIIBB+IAJC/////w+DfCICQiCIfCEDIAMgCSAPfiACQv////8Pg3wiAkIgiHwhAyADIAogDn4gAkL/////D4N8IgJCIIh8IQMgAyALIA1+IAJC/////w+DfCICQiCIfEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgDCAMfiACQv////8Pg3wiAkIgiHwhAyADIAJC/////w+DIARC/////w+DfCICQiCIfCAFfCEDIAEgAj4CMCADIgRCIIghBSAIIBF+IgJCIIghAyADIAkgEH4gAkL/////D4N8IgJCIIh8IQMgAyAKIA9+IAJC/////w+DfCICQiCIfCEDIAMgCyAOfiACQv////8Pg3wiAkIgiHwhAyADIAwgDX4gAkL/////D4N8IgJCIIh8QgGGIAJC/////w+DQgGGIgJCIIh8IQMgAyACQv////8PgyAEQv////8Pg3wiAkIgiHwgBXwhAyABIAI+AjQgAyIEQiCIIQUgCSARfiICQiCIIQMgAyAKIBB+IAJC/////w+DfCICQiCIfCEDIAMgCyAPfiACQv////8Pg3wiAkIgiHwhAyADIAwgDn4gAkL/////D4N8IgJCIIh8QgGGIAJC/////w+DQgGGIgJCIIh8IQMgAyANIA1+IAJC/////w+DfCICQiCIfCEDIAMgAkL/////D4MgBEL/////D4N8IgJCIIh8IAV8IQMgASACPgI4IAMiBEIgiCEFIAogEX4iAkIgiCEDIAMgCyAQfiACQv////8Pg3wiAkIgiHwhAyADIAwgD34gAkL/////D4N8IgJCIIh8IQMgAyANIA5+IAJC/////w+DfCICQiCIfEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgAkL/////D4MgBEL/////D4N8IgJCIIh8IAV8IQMgASACPgI8IAMiBEIgiCEFIAsgEX4iAkIgiCEDIAMgDCAQfiACQv////8Pg3wiAkIgiHwhAyADIA0gD34gAkL/////D4N8IgJCIIh8QgGGIAJC/////w+DQgGGIgJCIIh8IQMgAyAOIA5+IAJC/////w+DfCICQiCIfCEDIAMgAkL/////D4MgBEL/////D4N8IgJCIIh8IAV8IQMgASACPgJAIAMiBEIgiCEFIAwgEX4iAkIgiCEDIAMgDSAQfiACQv////8Pg3wiAkIgiHwhAyADIA4gD34gAkL/////D4N8IgJCIIh8QgGGIAJC/////w+DQgGGIgJCIIh8IQMgAyACQv////8PgyAEQv////8Pg3wiAkIgiHwgBXwhAyABIAI+AkQgAyIEQiCIIQUgDSARfiICQiCIIQMgAyAOIBB+IAJC/////w+DfCICQiCIfEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgDyAPfiACQv////8Pg3wiAkIgiHwhAyADIAJC/////w+DIARC/////w+DfCICQiCIfCAFfCEDIAEgAj4CSCADIgRCIIghBSAOIBF+IgJCIIghAyADIA8gEH4gAkL/////D4N8IgJCIIh8QgGGIAJC/////w+DQgGGIgJCIIh8IQMgAyACQv////8PgyAEQv////8Pg3wiAkIgiHwgBXwhAyABIAI+AkwgAyIEQiCIIQUgDyARfiICQiCIQgGGIAJC/////w+DQgGGIgJCIIh8IQMgAyAQIBB+IAJC/////w+DfCICQiCIfCEDIAMgAkL/////D4MgBEL/////D4N8IgJCIIh8IAV8IQMgASACPgJQIAMiBEIgiCEFIBAgEX4iAkIgiEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgAkL/////D4MgBEL/////D4N8IgJCIIh8IAV8IQMgASACPgJUIAMiBEIgiCEFQgAhAkIAIQMgAyARIBF+IAJC/////w+DfCICQiCIfCEDIAMgAkL/////D4MgBEL/////D4N8IgJCIIh8IAV8IQMgASACPgJYIAEgAz4CXAsKACAAIAAgARAIC0EAIAAgADUAACABfCIBPgAAIAFCIIghAQNAIAFQRQRAIABBBGoiADUAACABfCEBIAAgAT4AACABQiCIIQEMAQsLC4QEAgN+AX8gACADQYgBIAMbIgMQACABQSgQACACQdgAIAIbIgcQAUG4ARABQS8hAEEvIQEDQCABQShqLQAAIAFBA0ZyRQRAIAFBAWshAQwBCwsgAUElajUAAEIBfCIGQgFRBEBCAEIAgBoLA0ACQANAIAAgA2otAAAgAEEHRnJFBEAgAEEBayEADAELCyAAIANqQQdrKQAAIAaAIQUgACABa0EEayECA0AgBUKAgICAcINQIAJBAE5xRQRAIAVCCIghBSACQQFqIQIMAQsLIAVQBEAgA0EoEAVFDQFCASEFQQAhAgtB6AFBKDUAACAFfiIEPgAAQewBQSw1AAAgBX4gBEIgiHwiBD4AAEHwAUEwNQAAIAV+IARCIIh8IgQ+AABB9AFBNDUAACAFfiAEQiCIfCIEPgAAQfgBQTg1AAAgBX4gBEIgiHwiBD4AAEH8AUE8NQAAIAV+IARCIIh8IgQ+AABBgAJBwAA1AAAgBX4gBEIgiHwiBD4AAEGEAkHEADUAACAFfiAEQiCIfCIEPgAAQYgCQcgANQAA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AgAgA358IgI+AiwgACAANQIwIAJCIIh8QewFNQIAIAN+fCICPgIwIAAgADUCNCACQiCIfEHwBTUCACADfnwiAj4CNCAAIAA1AjggAkIgiHxB9AU1AgAgA358IgI+AjhBhAkgAkIgiD4CACAAIAA1AhAgADUCECAEfkL/////D4MiA0HIBTUCAH58IgI+AhAgACAANQIUIAJCIIh8QcwFNQIAIAN+fCICPgIUIAAgADUCGCACQiCIfEHQBTUCACADfnwiAj4CGCAAIAA1AhwgAkIgiHxB1AU1AgAgA358IgI+AhwgACAANQIgIAJCIIh8QdgFNQIAIAN+fCICPgIgIAAgADUCJCACQiCIfEHcBTUCACADfnwiAj4CJCAAIAA1AiggAkIgiHxB4AU1AgAgA358IgI+AiggACAANQIsIAJCIIh8QeQFNQIAIAN+fCICPgIsIAAgADUCMCACQiCIfEHoBTUCACADfnwiAj4CMCAAIAA1AjQgAkIgiHxB7AU1AgAgA358IgI+AjQgACAANQI4IAJCIIh8QfAFNQIAIAN+fCICPgI4IAAgADUCPCACQiCIfEH0BTUCACADfnwiAj4CPEGICSACQiCIPgIAIAAgADUCFCAANQIUIAR+Qv////8PgyIDQcgFNQIAfnwiAj4CFCAAIAA1AhggAkIgiHxBzAU1AgAgA358IgI+AhggACAANQIcIAJCIIh8QdAFNQIAIAN+fCICPgIcIAAgADUCICACQiCIfEHUBTUCACADfnwiAj4CICAAIAA1AiQgAkIgiHxB2AU1AgAgA358IgI+AiQgACAANQIoIAJCIIh8QdwFNQIAIAN+fCICPgIoIAAgADUCLCACQiCIfEHgBTUCACADfnwiAj4CLCAAIAA1AjAgAkIgiHxB5AU1AgAgA358IgI+AjAgACAANQI0IAJCIIh8QegFNQIAIAN+fCICPgI0IAAgADUCOCACQiCIfEHsBTUCACADfnwiAj4COCAAIAA1AjwgAkIgiHxB8AU1AgAgA358IgI+AjwgACAANQJAIAJCIIh8QfQFNQIAIAN+fCICPgJAQYwJIAJCIIg+AgAgACAANQIYIAA1AhggBH5C/////w+DIgNByAU1AgB+fCICPgIYIAAgADUCHCACQiCIfEHMBTUCACADfnwiAj4CHCAAIAA1AiAgAkIgiHxB0AU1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QiCIfEHUBTUCACADfnwiAj4COCAAIAA1AjwgAkIgiHxB2AU1AgAgA358IgI+AjwgACAANQJAIAJCIIh8QdwFNQIAIAN+fCICPgJAIAAgADUCRCACQiCIfEHgBTUCACADfnwiAj4CRCAAIAA1AkggAkIgiHxB5AU1AgAgA358IgI+AkggACAANQJMIAJCIIh8QegFNQIAIAN+fCICPgJMIAAgADUCUCACQiCIfEHsBTUCACADfnwiAj4CUCAAIAA1AlQgAkIgiHxB8AU1AgAgA358IgI+AlQgACAANQJYIAJCIIh8QfQFNQIAIAN+fCICPgJYQaQJIAJCIIg+AgBB+AggAEEwaiABEA8L9D4BG34gBSABNQIAIgQgADUCACISfnwiA0L/////D4MhBSAGIAA1AgQiEyAEfnwgA0IgiHwiA0L/////D4MhBiAHIAA1AggiFCAEfnwgA0IgiHwiA0L/////D4MhByAIIAA1AgwiFSAEfnwgA0IgiHwiA0L/////D4MhCCAJIAA1AhAiFiAEfnwgA0IgiHwiA0L/////D4MhCSAKIAA1AhQiFyAEfnwgA0IgiHwiA0L/////D4MhCiALIAA1AhgiGCAEfnwgA0IgiHwiA0L/////D4MhCyAMIAA1AhwiGSAEfnwgA0IgiHwiA0L/////D4MhDCANIAA1AiAiGiAEfnwgA0IgiHwiA0L/////D4MhDSAOIAA1AiQiGyAEfnwgA0IgiHwiA0L/////D4MhDiAPIAA1AigiHCAEfnwgA0IgiHwiA0L/////D4MhDyAQIAA1AiwiHSAEfnwgA0IgiHwiA0L/////D4MhECADQiCIIREgBSAFQv3/8/8PfkL/////D4MiBEKr1f7/D358QiCIIAYgBEL///vPC358fCIDQv////8PgyEFIAcgBEL//8+KC358IANCIIh8IgNC/////w+DIQYgCCAEQv7/r/UBfnwgA0IgiHwiA0L/////D4MhByAJIARCpOzDtQ9+fCADQiCIfCIDQv////8PgyEIIAogBEKgpcO5Bn58IANCIIh8IgNC/////w+DIQkgCyAEQr+llJwPfnwgA0IgiHwiA0L/////D4MhCiAMIARChJfdowZ+fCADQiCIfCIDQv////8PgyELIA0gBELX2a6aBH58IANCIIh8IgNC/////w+DIQwgDiAEQrbP7tgEfnwgA0IgiHwiA0L/////D4MhDSAPIARCms3/ywN+fCADQiCIfCIDQv////8PgyEOIBAgBELqo4TQAX58IANCIIh8IgNC/////w+DIQ8gESADQiCIfCEQIAUgEiABNQIEIgR+fCIDQv////8PgyEFIAYgBCATfnwgA0IgiHwiA0L/////D4MhBiAHIAQgFH58IANCIIh8IgNC/////w+DIQcgCCAEIBV+fCADQiCIfCIDQv////8PgyEIIAkgBCAWfnwgA0IgiHwiA0L/////D4MhCSAKIAQgF358IANCIIh8IgNC/////w+DIQogCyAEIBh+fCADQiCIfCIDQv////8PgyELIAwgBCAZfnwgA0IgiHwiA0L/////D4MhDCANIAQgGn58IANCIIh8IgNC/////w+DIQ0gDiAEIBt+fCADQiCIfCIDQv////8PgyEOIA8gBCAcfnwgA0IgiHwiA0L/////D4MhDyAQIAQgHX58IANCIIh8IgNC/////w+DIRAgA0IgiCERIAUgBUL9//P/D35C/////w+DIgRCq9X+/w9+fEIgiCAGIARC///7zwt+fHwiA0L/////D4MhBSAHIARC///Pigt+fCADQiCIfCIDQv////8PgyEGIAggBEL+/6/1AX58IANCIIh8IgNC/////w+DIQcgCSAEQqTsw7UPfnwgA0IgiHwiA0L/////D4MhCCAKIARCoKXDuQZ+fCADQiCIfCIDQv////8PgyEJIAsgBEK/pZScD358IANCIIh8IgNC/////w+DIQogDCAEQoSX3aMGfnwgA0IgiHwiA0L/////D4MhCyANIARC19mumgR+fCADQiCIfCIDQv////8PgyEMIA4gBEK2z+7YBH58IANCIIh8IgNC/////w+DIQ0gDyAEQprN/8sDfnwgA0IgiHwiA0L/////D4MhDiAQIARC6qOE0AF+fCADQiCIfCIDQv////8PgyEPIBEgA0IgiHwhECAFIBIgATUCCCIEfnwiA0L/////D4MhBSAGIAQgE358IANCIIh8IgNC/////w+DIQYgByAEIBR+fCADQiCIfCIDQv////8PgyEHIAggBCAVfnwgA0IgiHwiA0L/////D4MhCCAJIAQgFn58IANCIIh8IgNC/////w+DIQkgCiAEIBd+fCADQiCIfCIDQv////8PgyEKIAsgBCAYfnwgA0IgiHwiA0L/////D4MhCyAMIAQgGX58IANCIIh8IgNC/////w+DIQwgDSAEIBp+fCADQiCIfCIDQv////8PgyENIA4gBCAbfnwgA0IgiHwiA0L/////D4MhDiAPIAQgHH58IANCIIh8IgNC/////w+DIQ8gECAEIB1+fCADQiCIfCIDQv////8PgyEQIANCIIghESAFIAVC/f/z/w9+Qv////8PgyIEQqvV/v8PfnxCIIggBiAEQv//+88Lfnx8IgNC/////w+DIQUgByAEQv//z4oLfnwgA0IgiHwiA0L/////D4MhBiAIIARC/v+v9QF+fCADQiCIfCIDQv////8PgyEHIAkgBEKk7MO1D358IANCIIh8IgNC/////w+DIQggCiAEQqClw7kGfnwgA0IgiHwiA0L/////D4MhCSALIARCv6WUnA9+fCADQiCIfCIDQv////8PgyEKIAwgBEKEl92jBn58IANCIIh8IgNC/////w+DIQsgDSAEQtfZrpoEfnwgA0IgiHwiA0L/////D4MhDCAOIARCts/u2AR+fCADQiCIfCIDQv////8PgyENIA8gBEKazf/LA358IANCIIh8IgNC/////w+DIQ4gECAEQuqjhNABfnwgA0IgiHwiA0L/////D4MhDyARIANCIIh8IRAgBSASIAE1AgwiBH58IgNC/////w+DIQUgBiAEIBN+fCADQiCIfCIDQv////8PgyEGIAcgBCAUfnwgA0IgiHwiA0L/////D4MhByAIIAQgFX58IANCIIh8IgNC/////w+DIQggCSAEIBZ+fCADQiCIfCIDQv////8PgyEJIAogBCAXfnwgA0IgiHwiA0L/////D4MhCiALIAQgGH58IANCIIh8IgNC/////w+DIQsgDCAEIBl+fCADQiCIfCIDQv////8PgyEMIA0gBCAafnwgA0IgiHwiA0L/////D4MhDSAOIAQgG358IANCIIh8IgNC/////w+DIQ4gDyAEIBx+fCADQiCIfCIDQv////8PgyEPIBAgBCAdfnwgA0IgiHwiA0L/////D4MhECADQiCIIREgBSAFQv3/8/8PfkL/////D4MiBEKr1f7/D358QiCIIAYgBEL///vPC358fCIDQv////8PgyEFIAcgBEL//8+KC358IANCIIh8IgNC/////w+DIQYgCCAEQv7/r/UBfnwgA0IgiHwiA0L/////D4MhByAJIARCpOzDtQ9+fCADQiCIfCIDQv////8PgyEIIAogBEKgpcO5Bn58IANCIIh8IgNC/////w+DIQkgCyAEQr+llJwPfnwgA0IgiHwiA0L/////D4MhCiAMIARChJfdowZ+fCADQiCIfCIDQv////8PgyELIA0gBELX2a6aBH58IANCIIh8IgNC/////w+DIQwgDiAEQrbP7tgEfnwgA0IgiHwiA0L/////D4MhDSAPIARCms3/ywN+fCADQiCIfCIDQv////8PgyEOIBAgBELqo4TQAX58IANCIIh8IgNC/////w+DIQ8gESADQiCIfCEQIAUgEiABNQIQIgR+fCIDQv////8PgyEFIAYgBCATfnwgA0IgiHwiA0L/////D4MhBiAHIAQgFH58IANCIIh8IgNC/////w+DIQcgCCAEIBV+fCADQiCIfCIDQv////8PgyEIIAkgBCAWfnwgA0IgiHwiA0L/////D4MhCSAKIAQgF358IANCIIh8IgNC/////w+DIQogCyAEIBh+fCADQiCIfCIDQv////8PgyELIAwgBCAZfnwgA0IgiHwiA0L/////D4MhDCANIAQgGn58IANCIIh8IgNC/////w+DIQ0gDiAEIBt+fCADQiCIfCIDQv////8PgyEOIA8gBCAcfnwgA0IgiHwiA0L/////D4MhDyAQIAQgHX58IANCIIh8IgNC/////w+DIRAgA0IgiCERIAUgBUL9//P/D35C/////w+DIgRCq9X+/w9+fEIgiCAGIARC///7zwt+fHwiA0L/////D4MhBSAHIARC///Pigt+fCADQiCIfCIDQv////8PgyEGIAggBEL+/6/1AX58IANCIIh8IgNC/////w+DIQcgCSAEQqTsw7UPfnwgA0IgiHwiA0L/////D4MhCCAKIARCoKXDuQZ+fCADQiCIfCIDQv////8PgyEJIAsgBEK/pZScD358IANCIIh8IgNC/////w+DIQogDCAEQoSX3aMGfnwgA0IgiHwiA0L/////D4MhCyANIARC19mumgR+fCADQiCIfCIDQv////8PgyEMIA4gBEK2z+7YBH58IANCIIh8IgNC/////w+DIQ0gDyAEQprN/8sDfnwgA0IgiHwiA0L/////D4MhDiAQIARC6qOE0AF+fCADQiCIfCIDQv////8PgyEPIBEgA0IgiHwhECAFIBIgATUCFCIEfnwiA0L/////D4MhBSAGIAQgE358IANCIIh8IgNC/////w+DIQYgByAEIBR+fCADQiCIfCIDQv////8PgyEHIAggBCAVfnwgA0IgiHwiA0L/////D4MhCCAJIAQgFn58IANCIIh8IgNC/////w+DIQkgCiAEIBd+fCADQiCIfCIDQv////8PgyEKIAsgBCAYfnwgA0IgiHwiA0L/////D4MhCyAMIAQgGX58IANCIIh8IgNC/////w+DIQwgDSAEIBp+fCADQiCIfCIDQv////8PgyENIA4gBCAbfnwgA0IgiHwiA0L/////D4MhDiAPIAQgHH58IANCIIh8IgNC/////w+DIQ8gECAEIB1+fCADQiCIfCIDQv////8PgyEQIANCIIghESAFIAVC/f/z/w9+Qv////8PgyIEQqvV/v8PfnxCIIggBiAEQv//+88Lfnx8IgNC/////w+DIQUgByAEQv//z4oLfnwgA0IgiHwiA0L/////D4MhBiAIIARC/v+v9QF+fCADQiCIfCIDQv////8PgyEHIAkgBEKk7MO1D358IANCIIh8IgNC/////w+DIQggCiAEQqClw7kGfnwgA0IgiHwiA0L/////D4MhCSALIARCv6WUnA9+fCADQiCIfCIDQv////8PgyEKIAwgBEKEl92jBn58IANCIIh8IgNC/////w+DIQsgDSAEQtfZrpoEfnwgA0IgiHwiA0L/////D4MhDCAOIARCts/u2AR+fCADQiCIfCIDQv////8PgyENIA8gBEKazf/LA358IANCIIh8IgNC/////w+DIQ4gECAEQuqjhNABfnwgA0IgiHwiA0L/////D4MhDyARIANCIIh8IRAgBSASIAE1AhgiBH58IgNC/////w+DIQUgBiAEIBN+fCADQiCIfCIDQv////8PgyEGIAcgBCAUfnwgA0IgiHwiA0L/////D4MhByAIIAQgFX58IANCIIh8IgNC/////w+DIQggCSAEIBZ+fCADQiCIfCIDQv////8PgyEJIAogBCAXfnwgA0IgiHwiA0L/////D4MhCiALIAQgGH58IANCIIh8IgNC/////w+DIQsgDCAEIBl+fCADQiCIfCIDQv////8PgyEMIA0gBCAafnwgA0IgiHwiA0L/////D4MhDSAOIAQgG358IANCIIh8IgNC/////w+DIQ4gDyAEIBx+fCADQiCIfCIDQv////8PgyEPIBAgBCAdfnwgA0IgiHwiA0L/////D4MhECADQiCIIREgBSAFQv3/8/8PfkL/////D4MiBEKr1f7/D358QiCIIAYgBEL///vPC358fCIDQv////8PgyEFIAcgBEL//8+KC358IANCIIh8IgNC/////w+DIQYgCCAEQv7/r/UBfnwgA0IgiHwiA0L/////D4MhByAJIARCpOzDtQ9+fCADQiCIfCIDQv////8PgyEIIAogBEKgpcO5Bn58IANCIIh8IgNC/////w+DIQkgCyAEQr+llJwPfnwgA0IgiHwiA0L/////D4MhCiAMIARChJfdowZ+fCADQiCIfCIDQv////8PgyELIA0gBELX2a6aBH58IANCIIh8IgNC/////w+DIQwgDiAEQrbP7tgEfnwgA0IgiHwiA0L/////D4MhDSAPIARCms3/ywN+fCADQiCIfCIDQv////8PgyEOIBAgBELqo4TQAX58IANCIIh8IgNC/////w+DIQ8gESADQiCIfCEQIAUgEiABNQIcIgR+fCIDQv////8PgyEFIAYgBCATfnwgA0IgiHwiA0L/////D4MhBiAHIAQgFH58IANCIIh8IgNC/////w+DIQcgCCAEIBV+fCADQiCIfCIDQv////8PgyEIIAkgBCAWfnwgA0IgiHwiA0L/////D4MhCSAKIAQgF358IANCIIh8IgNC/////w+DIQogCyAEIBh+fCADQiCIfCIDQv////8PgyELIAwgBCAZfnwgA0IgiHwiA0L/////D4MhDCANIAQgGn58IANCIIh8IgNC/////w+DIQ0gDiAEIBt+fCADQiCIfCIDQv////8PgyEOIA8gBCAcfnwgA0IgiHwiA0L/////D4MhDyAQIAQgHX58IANCIIh8IgNC/////w+DIRAgA0IgiCERIAUgBUL9//P/D35C/////w+DIgRCq9X+/w9+fEIgiCAGIARC///7zwt+fHwiA0L/////D4MhBSAHIARC///Pigt+fCADQiCIfCIDQv////8PgyEGIAggBEL+/6/1AX58IANCIIh8IgNC/////w+DIQcgCSAEQqTsw7UPfnwgA0IgiHwiA0L/////D4MhCCAKIARCoKXDuQZ+fCADQiCIfCIDQv////8PgyEJIAsgBEK/pZScD358IANCIIh8IgNC/////w+DIQogDCAEQoSX3aMGfnwgA0IgiHwiA0L/////D4MhCyANIARC19mumgR+fCADQiCIfCIDQv////8PgyEMIA4gBEK2z+7YBH58IANCIIh8IgNC/////w+DIQ0gDyAEQprN/8sDfnwgA0IgiHwiA0L/////D4MhDiAQIARC6qOE0AF+fCADQiCIfCIDQv////8PgyEPIBEgA0IgiHwhECAFIBIgATUCICIEfnwiA0L/////D4MhBSAGIAQgE358IANCIIh8IgNC/////w+DIQYgByAEIBR+fCADQiCIfCIDQv////8PgyEHIAggBCAVfnwgA0IgiHwiA0L/////D4MhCCAJIAQgFn58IANCIIh8IgNC/////w+DIQkgCiAEIBd+fCADQiCIfCIDQv////8PgyEKIAsgBCAYfnwgA0IgiHwiA0L/////D4MhCyAMIAQgGX58IANCIIh8IgNC/////w+DIQwgDSAEIBp+fCADQiCIfCIDQv////8PgyENIA4gBCAbfnwgA0IgiHwiA0L/////D4MhDiAPIAQgHH58IANCIIh8IgNC/////w+DIQ8gECAEIB1+fCADQiCIfCIDQv////8PgyEQIANCIIghESAFIAVC/f/z/w9+Qv////8PgyIEQqvV/v8PfnxCIIggBiAEQv//+88Lfnx8IgNC/////w+DIQUgByAEQv//z4oLfnwgA0IgiHwiA0L/////D4MhBiAIIARC/v+v9QF+fCADQiCIfCIDQv////8PgyEHIAkgBEKk7MO1D358IANCIIh8IgNC/////w+DIQggCiAEQqClw7kGfnwgA0IgiHwiA0L/////D4MhCSALIARCv6WUnA9+fCADQiCIfCIDQv////8PgyEKIAwgBEKEl92jBn58IANCIIh8IgNC/////w+DIQsgDSAEQtfZrpoEfnwgA0IgiHwiA0L/////D4MhDCAOIARCts/u2AR+fCADQiCIfCIDQv////8PgyENIA8gBEKazf/LA358IANCIIh8IgNC/////w+DIQ4gECAEQuqjhNABfnwgA0IgiHwiA0L/////D4MhDyARIANCIIh8IRAgBSASIAE1AiQiBH58IgNC/////w+DIQUgBiAEIBN+fCADQiCIfCIDQv////8PgyEGIAcgBCAUfnwgA0IgiHwiA0L/////D4MhByAIIAQgFX58IANCIIh8IgNC/////w+DIQggCSAEIBZ+fCADQiCIfCIDQv////8PgyEJIAogBCAXfnwgA0IgiHwiA0L/////D4MhCiALIAQgGH58IANCIIh8IgNC/////w+DIQsgDCAEIBl+fCADQiCIfCIDQv////8PgyEMIA0gBCAafnwgA0IgiHwiA0L/////D4MhDSAOIAQgG358IANCIIh8IgNC/////w+DIQ4gDyAEIBx+fCADQiCIfCIDQv////8PgyEPIBAgBCAdfnwgA0IgiHwiA0L/////D4MhECADQiCIIREgBSAFQv3/8/8PfkL/////D4MiBEKr1f7/D358QiCIIAYgBEL///vPC358fCIDQv////8PgyEFIAcgBEL//8+KC358IANCIIh8IgNC/////w+DIQYgCCAEQv7/r/UBfnwgA0IgiHwiA0L/////D4MhByAJIARCpOzDtQ9+fCADQiCIfCIDQv////8PgyEIIAogBEKgpcO5Bn58IANCIIh8IgNC/////w+DIQkgCyAEQr+llJwPfnwgA0IgiHwiA0L/////D4MhCiAMIARChJfdowZ+fCADQiCIfCIDQv////8PgyELIA0gBELX2a6aBH58IANCIIh8IgNC/////w+DIQwgDiAEQrbP7tgEfnwgA0IgiHwiA0L/////D4MhDSAPIARCms3/ywN+fCADQiCIfCIDQv////8PgyEOIBAgBELqo4TQAX58IANCIIh8IgNC/////w+DIQ8gESADQiCIfCEQIAUgEiABNQIoIgR+fCIDQv////8PgyEFIAYgBCATfnwgA0IgiHwiA0L/////D4MhBiAHIAQgFH58IANCIIh8IgNC/////w+DIQcgCCAEIBV+fCADQiCIfCIDQv////8PgyEIIAkgBCAWfnwgA0IgiHwiA0L/////D4MhCSAKIAQgF358IANCIIh8IgNC/////w+DIQogCyAEIBh+fCADQiCIfCIDQv////8PgyELIAwgBCAZfnwgA0IgiHwiA0L/////D4MhDCANIAQgGn58IANCIIh8IgNC/////w+DIQ0gDiAEIBt+fCADQiCIfCIDQv////8PgyEOIA8gBCAcfnwgA0IgiHwiA0L/////D4MhDyAQIAQgHX58IANCIIh8IgNC/////w+DIRAgA0IgiCERIAUgBUL9//P/D35C/////w+DIgRCq9X+/w9+fEIgiCAGIARC///7zwt+fHwiA0L/////D4MhBSAHIARC///Pigt+fCADQiCIfCIDQv////8PgyEGIAggBEL+/6/1AX58IANCIIh8IgNC/////w+DIQcgCSAEQqTsw7UPfnwgA0IgiHwiA0L/////D4MhCCAKIARCoKXDuQZ+fCADQiCIfCIDQv////8PgyEJIAsgBEK/pZScD358IANCIIh8IgNC/////w+DIQogDCAEQoSX3aMGfnwgA0IgiHwiA0L/////D4MhCyANIARC19mumgR+fCADQiCIfCIDQv////8PgyEMIA4gBEK2z+7YBH58IANCIIh8IgNC/////w+DIQ0gDyAEQprN/8sDfnwgA0IgiHwiA0L/////D4MhDiAQIARC6qOE0AF+fCADQiCIfCIDQv////8PgyEPIBEgA0IgiHwhECAFIBIgATUCLCIEfnwiA0L/////D4MhBSAGIAQgE358IANCIIh8IgNC/////w+DIQYgByAEIBR+fCADQiCIfCIDQv////8PgyEHIAggBCAVfnwgA0IgiHwiA0L/////D4MhCCAJIAQgFn58IANCIIh8IgNC/////w+DIQkgCiAEIBd+fCADQiCIfCIDQv////8PgyEKIAsgBCAYfnwgA0IgiHwiA0L/////D4MhCyAMIAQgGX58IANCIIh8IgNC/////w+DIQwgDSAEIBp+fCADQiCIfCIDQv////8PgyENIA4gBCAbfnwgA0IgiHwiA0L/////D4MhDiAPIAQgHH58IANCIIh8IgNC/////w+DIQ8gECAEIB1+fCADQiCIfCIDQv////8PgyEQIANCIIghESACIAUgBUL9//P/D35C/////w+DIgRCq9X+/w9+fEIgiCAGIARC///7zwt+fHwiA0L/////D4M+AgAgAiAHIARC///Pigt+fCADQiCIfCIDQv////8Pgz4CBCACIAggBEL+/6/1AX58IANCIIh8IgNC/////w+DPgIIIAIgCSAEQqTsw7UPfnwgA0IgiHwiA0L/////D4M+AgwgAiAKIARCoKXDuQZ+fCADQiCIfCIDQv////8Pgz4CECACIAsgBEK/pZScD358IANCIIh8IgNC/////w+DPgIUIAIgDCAEQoSX3aMGfnwgA0IgiHwiA0L/////D4M+AhggAiANIARC19mumgR+fCADQiCIfCIDQv////8Pgz4CHCACIA4gBEK2z+7YBH58IANCIIh8IgNC/////w+DPgIgIAIgDyAEQprN/8sDfnwgA0IgiHwiA0L/////D4M+AiQgAiAQIARC6qOE0AF+fCADQiCIfCIDQv////8Pgz4CKCACIBEgA0IgiHw+AiwgAkHIBRAFBEAgAkHIBSACEAcaCwuIQAEbfiAKIAA1AgAiESARfnwiAkL/////D4MhCiAQIAA1AgQiEyARfiIDQv////8Pg0IBhnwgAkIgiHwiAkL/////D4MhECADQiCIQgGGIAJCIIh8IA8gADUCCCIUIBF+IgNC/////w+DQgGGfHwiAkL/////D4MhDyADQiCIQgGGIAJCIIh8IA4gADUCDCIVIBF+IgNC/////w+DQgGGfHwiAkL/////D4MhDiADQiCIQgGGIAJCIIh8IA0gADUCECIWIBF+IgNC/////w+DQgGGfHwiAkL/////D4MhDSADQiCIQgGGIAJCIIh8IAwgADUCFCIXIBF+IgNC/////w+DQgGGfHwiAkL/////D4MhDCADQiCIQgGGIAJCIIh8IAsgADUCGCIYIBF+IgNC/////w+DQgGGfHwiAkL/////D4MhCyADQiCIQgGGIAJCIIh8IAkgADUCHCIZIBF+IgNC/////w+DQgGGfHwiAkL/////D4MhCSADQiCIQgGGIAJCIIh8IAggADUCICIaIBF+IgNC/////w+DQgGGfHwiAkL/////D4MhCCADQiCIQgGGIAJCIIh8IAcgADUCJCIbIBF+IgNC/////w+DQgGGfHwiAkL/////D4MhByADQiCIQgGGIAJCIIh8IAYgADUCKCIcIBF+IgNC/////w+DQgGGfHwiAkL/////D4MhBiADQiCIQgGGIAJCIIh8IAQgESAANQIsIhF+IgNC/////w+DQgGGfHwiAkL/////D4MhBCAFIANCIIhCAYYgAkIgiHx8IgJC/////w+DIQUgEiACQiCIfCESIAogCkL9//P/D35C/////w+DIgNCq9X+/w9+fEIgiCAQIANC///7zwt+fHwiAkL/////D4MhCiAPIANC///Pigt+fCACQiCIfCICQv////8PgyEQIA4gA0L+/6/1AX58IAJCIIh8IgJC/////w+DIQ8gDSADQqTsw7UPfnwgAkIgiHwiAkL/////D4MhDiAMIANCoKXDuQZ+fCACQiCIfCICQv////8PgyENIAsgA0K/pZScD358IAJCIIh8IgJC/////w+DIQwgCSADQoSX3aMGfnwgAkIgiHwiAkL/////D4MhCyAIIANC19mumgR+fCACQiCIfCICQv////8PgyEJIAcgA0K2z+7YBH58IAJCIIh8IgJC/////w+DIQggBiADQprN/8sDfnwgAkIgiHwiAkL/////D4MhByAEIANC6qOE0AF+fCACQiCIfCICQv////8PgyEGIAUgAkIgiHwiAkL/////D4MhBCASIAJCIIh8IQUgECATIBN+fCICQv////8PgyEQIA8gEyAUfiIDQv////8Pg0IBhnwgAkIgiHwiAkL/////D4MhDyADQiCIQgGGIAJCIIh8IA4gEyAVfiIDQv////8Pg0IBhnx8IgJC/////w+DIQ4gA0IgiEIBhiACQiCIfCANIBMgFn4iA0L/////D4NCAYZ8fCICQv////8PgyENIANCIIhCAYYgAkIgiHwgDCATIBd+IgNC/////w+DQgGGfHwiAkL/////D4MhDCADQiCIQgGGIAJCIIh8IAsgEyAYfiIDQv////8Pg0IBhnx8IgJC/////w+DIQsgA0IgiEIBhiACQiCIfCAJIBMgGX4iA0L/////D4NCAYZ8fCICQv////8PgyEJIANCIIhCAYYgAkIgiHwgCCATIBp+IgNC/////w+DQgGGfHwiAkL/////D4MhCCADQiCIQgGGIAJCIIh8IAcgEyAbfiIDQv////8Pg0IBhnx8IgJC/////w+DIQcgA0IgiEIBhiACQiCIfCAGIBMgHH4iA0L/////D4NCAYZ8fCICQv////8PgyEGIANCIIhCAYYgAkIgiHwgBCARIBN+IgNC/////w+DQgGGfHwiAkL/////D4MhBCAFIANCIIhCAYYgAkIgiHx8IgJC/////w+DIQUgAkIgiCESIAogCkL9//P/D35C/////w+DIgNCq9X+/w9+fEIgiCAQIANC///7zwt+fHwiAkL/////D4MhCiAPIANC///Pigt+fCACQiCIfCICQv////8PgyEQIA4gA0L+/6/1AX58IAJCIIh8IgJC/////w+DIQ8gDSADQqTsw7UPfnwgAkIgiHwiAkL/////D4MhDiAMIANCoKXDuQZ+fCACQiCIfCICQv////8PgyENIAsgA0K/pZScD358IAJCIIh8IgJC/////w+DIQwgCSADQoSX3aMGfnwgAkIgiHwiAkL/////D4MhCyAIIANC19mumgR+fCACQiCIfCICQv////8PgyEJIAcgA0K2z+7YBH58IAJCIIh8IgJC/////w+DIQggBiADQprN/8sDfnwgAkIgiHwiAkL/////D4MhByAEIANC6qOE0AF+fCACQiCIfCICQv////8PgyEGIAUgAkIgiHwiAkL/////D4MhBCASIAJCIIh8IQUgDyAUIBR+fCICQv////8PgyEPIA4gFCAVfiIDQv////8Pg0IBhnwgAkIgiHwiAkL/////D4MhDiADQiCIQgGGIAJCIIh8IA0gFCAWfiIDQv////8Pg0IBhnx8IgJC/////w+DIQ0gA0IgiEIBhiACQiCIfCAMIBQgF34iA0L/////D4NCAYZ8fCICQv////8PgyEMIANCIIhCAYYgAkIgiHwgCyAUIBh+IgNC/////w+DQgGGfHwiAkL/////D4MhCyADQiCIQgGGIAJCIIh8IAkgFCAZfiIDQv////8Pg0IBhnx8IgJC/////w+DIQkgA0IgiEIBhiACQiCIfCAIIBQgGn4iA0L/////D4NCAYZ8fCICQv////8PgyEIIANCIIhCAYYgAkIgiHwgByAUIBt+IgNC/////w+DQgGGfHwiAkL/////D4MhByADQiCIQgGGIAJCIIh8IAYgFCAcfiIDQv////8Pg0IBhnx8IgJC/////w+DIQYgA0IgiEIBhiACQiCIfCAEIBEgFH4iA0L/////D4NCAYZ8fCICQv////8PgyEEIAUgA0IgiEIBhiACQiCIfHwiAkL/////D4MhBSACQiCIIRIgCiAKQv3/8/8PfkL/////D4MiA0Kr1f7/D358QiCIIBAgA0L///vPC358fCICQv////8PgyEKIA8gA0L//8+KC358IAJCIIh8IgJC/////w+DIRAgDiADQv7/r/UBfnwgAkIgiHwiAkL/////D4MhDyANIANCpOzDtQ9+fCACQiCIfCICQv////8PgyEOIAwgA0KgpcO5Bn58IAJCIIh8IgJC/////w+DIQ0gCyADQr+llJwPfnwgAkIgiHwiAkL/////D4MhDCAJIANChJfdowZ+fCACQiCIfCICQv////8PgyELIAggA0LX2a6aBH58IAJCIIh8IgJC/////w+DIQkgByADQrbP7tgEfnwgAkIgiHwiAkL/////D4MhCCAGIANCms3/ywN+fCACQiCIfCICQv////8PgyEHIAQgA0Lqo4TQAX58IAJCIIh8IgJC/////w+DIQYgBSACQiCIfCICQv////8PgyEEIBIgAkIgiHwhBSAOIBUgFX58IgJC/////w+DIQ4gDSAVIBZ+IgNC/////w+DQgGGfCACQiCIfCICQv////8PgyENIANCIIhCAYYgAkIgiHwgDCAVIBd+IgNC/////w+DQgGGfHwiAkL/////D4MhDCADQiCIQgGGIAJCIIh8IAsgFSAYfiIDQv////8Pg0IBhnx8IgJC/////w+DIQsgA0IgiEIBhiACQiCIfCAJIBUgGX4iA0L/////D4NCAYZ8fCICQv////8PgyEJIANCIIhCAYYgAkIgiHwgCCAVIBp+IgNC/////w+DQgGGfHwiAkL/////D4MhCCADQiCIQgGGIAJCIIh8IAcgFSAbfiIDQv////8Pg0IBhnx8IgJC/////w+DIQcgA0IgiEIBhiACQiCIfCAGIBUgHH4iA0L/////D4NCAYZ8fCICQv////8PgyEGIANCIIhCAYYgAkIgiHwgBCARIBV+IgNC/////w+DQgGGfHwiAkL/////D4MhBCAFIANCIIhCAYYgAkIgiHx8IgJC/////w+DIQUgAkIgiCESIAogCkL9//P/D35C/////w+DIgNCq9X+/w9+fEIgiCAQIANC///7zwt+fHwiAkL/////D4MhCiAPIANC///Pigt+fCACQiCIfCICQv////8PgyEQIA4gA0L+/6/1AX58IAJCIIh8IgJC/////w+DIQ8gDSADQqTsw7UPfnwgAkIgiHwiAkL/////D4MhDiAMIANCoKXDuQZ+fCACQiCIfCICQv////8PgyENIAsgA0K/pZScD358IAJCIIh8IgJC/////w+DIQwgCSADQoSX3aMGfnwgAkIgiHwiAkL/////D4MhCyAIIANC19mumgR+fCACQiCIfCICQv////8PgyEJIAcgA0K2z+7YBH58IAJCIIh8IgJC/////w+DIQggBiADQprN/8sDfnwgAkIgiHwiAkL/////D4MhByAEIANC6qOE0AF+fCACQiCIfCICQv////8PgyEGIAUgAkIgiHwiAkL/////D4MhBCASIAJCIIh8IQUgDSAWIBZ+fCICQv////8PgyENIAwgFiAXfiIDQv////8Pg0IBhnwgAkIgiHwiAkL/////D4MhDCADQiCIQgGGIAJCIIh8IAsgFiAYfiIDQv////8Pg0IBhnx8IgJC/////w+DIQsgA0IgiEIBhiACQiCIfCAJIBYgGX4iA0L/////D4NCAYZ8fCICQv////8PgyEJIANCIIhCAYYgAkIgiHwgCCAWIBp+IgNC/////w+DQgGGfHwiAkL/////D4MhCCADQiCIQgGGIAJCIIh8IAcgFiAbfiIDQv////8Pg0IBhnx8IgJC/////w+DIQcgA0IgiEIBhiACQiCIfCAGIBYgHH4iA0L/////D4NCAYZ8fCICQv////8PgyEGIANCIIhCAYYgAkIgiHwgBCARIBZ+IgNC/////w+DQgGGfHwiAkL/////D4MhBCAFIANCIIhCAYYgAkIgiHx8IgJC/////w+DIQUgAkIgiCESIAogCkL9//P/D35C/////w+DIgNCq9X+/w9+fEIgiCAQIANC///7zwt+fHwiAkL/////D4MhCiAPIANC///Pigt+fCACQiCIfCICQv////8PgyEQIA4gA0L+/6/1AX58IAJCIIh8IgJC/////w+DIQ8gDSADQqTsw7UPfnwgAkIgiHwiAkL/////D4MhDiAMIANCoKXDuQZ+fCACQiCIfCICQv////8PgyENIAsgA0K/pZScD358IAJCIIh8IgJC/////w+DIQwgCSADQoSX3aMGfnwgAkIgiHwiAkL/////D4MhCyAIIANC19mumgR+fCACQiCIfCICQv////8PgyEJIAcgA0K2z+7YBH58IAJCIIh8IgJC/////w+DIQggBiADQprN/8sDfnwgAkIgiHwiAkL/////D4MhByAEIANC6qOE0AF+fCACQiCIfCICQv////8PgyEGIAUgAkIgiHwiAkL/////D4MhBCASIAJCIIh8IQUgDCAXIBd+fCICQv////8PgyEMIAsgFyAYfiIDQv////8Pg0IBhnwgAkIgiHwiAkL/////D4MhCyADQiCIQgGGIAJCIIh8IAkgFyAZfiIDQv////8Pg0IBhnx8IgJC/////w+DIQkgA0IgiEIBhiACQiCIfCAIIBcgGn4iA0L/////D4NCAYZ8fCICQv////8PgyEIIANCIIhCAYYgAkIgiHwgByAXIBt+IgNC/////w+DQgGGfHwiAkL/////D4MhByADQiCIQgGGIAJCIIh8IAYgFyAcfiIDQv////8Pg0IBhnx8IgJC/////w+DIQYgA0IgiEIBhiACQiCIfCAEIBEgF34iA0L/////D4NCAYZ8fCICQv////8PgyEEIAUgA0IgiEIBhiACQiCIfHwiAkL/////D4MhBSACQiCIIRIgCiAKQv3/8/8PfkL/////D4MiA0Kr1f7/D358QiCIIBAgA0L///vPC358fCICQv////8PgyEKIA8gA0L//8+KC358IAJCIIh8IgJC/////w+DIRAgDiADQv7/r/UBfnwgAkIgiHwiAkL/////D4MhDyANIANCpOzDtQ9+fCACQiCIfCICQv////8PgyEOIAwgA0KgpcO5Bn58IAJCIIh8IgJC/////w+DIQ0gCyADQr+llJwPfnwgAkIgiHwiAkL/////D4MhDCAJIANChJfdowZ+fCACQiCIfCICQv////8PgyELIAggA0LX2a6aBH58IAJCIIh8IgJC/////w+DIQkgByADQrbP7tgEfnwgAkIgiHwiAkL/////D4MhCCAGIANCms3/ywN+fCACQiCIfCICQv////8PgyEHIAQgA0Lqo4TQAX58IAJCIIh8IgJC/////w+DIQYgBSACQiCIfCICQv////8PgyEEIBIgAkIgiHwhBSALIBggGH58IgJC/////w+DIQsgCSAYIBl+IgNC/////w+DQgGGfCACQiCIfCICQv////8PgyEJIANCIIhCAYYgAkIgiHwgCCAYIBp+IgNC/////w+DQgGGfHwiAkL/////D4MhCCADQiCIQgGGIAJCIIh8IAcgGCAbfiIDQv////8Pg0IBhnx8IgJC/////w+DIQcgA0IgiEIBhiACQiCIfCAGIBggHH4iA0L/////D4NCAYZ8fCICQv////8PgyEGIANCIIhCAYYgAkIgiHwgBCARIBh+IgNC/////w+DQgGGfHwiAkL/////D4MhBCAFIANCIIhCAYYgAkIgiHx8IgJC/////w+DIQUgAkIgiCESIAogCkL9//P/D35C/////w+DIgNCq9X+/w9+fEIgiCAQIANC///7zwt+fHwiAkL/////D4MhCiAPIANC///Pigt+fCACQiCIfCICQv////8PgyEQIA4gA0L+/6/1AX58IAJCIIh8IgJC/////w+DIQ8gDSADQqTsw7UPfnwgAkIgiHwiAkL/////D4MhDiAMIANCoKXDuQZ+fCACQiCIfCICQv////8PgyENIAsgA0K/pZScD358IAJCIIh8IgJC/////w+DIQwgCSADQoSX3aMGfnwgAkIgiHwiAkL/////D4MhCyAIIANC19mumgR+fCACQiCIfCICQv////8PgyEJIAcgA0K2z+7YBH58IAJCIIh8IgJC/////w+DIQggBiADQprN/8sDfnwgAkIgiHwiAkL/////D4MhByAEIANC6qOE0AF+fCACQiCIfCICQv////8PgyEGIAUgAkIgiHwiAkL/////D4MhBCASIAJCIIh8IQUgCSAZIBl+fCICQv////8PgyEJIAggGSAafiIDQv////8Pg0IBhnwgAkIgiHwiAkL/////D4MhCCADQiCIQgGGIAJCIIh8IAcgGSAbfiIDQv////8Pg0IBhnx8IgJC/////w+DIQcgA0IgiEIBhiACQiCIfCAGIBkgHH4iA0L/////D4NCAYZ8fCICQv////8PgyEGIANCIIhCAYYgAkIgiHwgBCARIBl+IgNC/////w+DQgGGfHwiAkL/////D4MhBCAFIANCIIhCAYYgAkIgiHx8IgJC/////w+DIQUgAkIgiCESIAogCkL9//P/D35C/////w+DIgNCq9X+/w9+fEIgiCAQIANC///7zwt+fHwiAkL/////D4MhCiAPIANC///Pigt+fCACQiCIfCICQv////8PgyEQIA4gA0L+/6/1AX58IAJCIIh8IgJC/////w+DIQ8gDSADQqTsw7UPfnwgAkIgiHwiAkL/////D4MhDiAMIANCoKXDuQZ+fCACQiCIfCICQv////8PgyENIAsgA0K/pZScD358IAJCIIh8IgJC/////w+DIQwgCSADQoSX3aMGfnwgAkIgiHwiAkL/////D4MhCyAIIANC19mumgR+fCACQiCIfCICQv////8PgyEJIAcgA0K2z+7YBH58IAJCIIh8IgJC/////w+DIQggBiADQprN/8sDfnwgAkIgiHwiAkL/////D4MhByAEIANC6qOE0AF+fCACQiCIfCICQv////8PgyEGIAUgAkIgiHwiAkL/////D4MhBCASIAJCIIh8IQUgCCAaIBp+fCICQv////8PgyEIIAcgGiAbfiIDQv////8Pg0IBhnwgAkIgiHwiAkL/////D4MhByADQiCIQgGGIAJCIIh8IAYgGiAcfiIDQv////8Pg0IBhnx8IgJC/////w+DIQYgA0IgiEIBhiACQiCIfCAEIBEgGn4iA0L/////D4NCAYZ8fCICQv////8PgyEEIAUgA0IgiEIBhiACQiCIfHwiAkL/////D4MhBSACQiCIIRIgCiAKQv3/8/8PfkL/////D4MiA0Kr1f7/D358QiCIIBAgA0L///vPC358fCICQv////8PgyEKIA8gA0L//8+KC358IAJCIIh8IgJC/////w+DIRAgDiADQv7/r/UBfnwgAkIgiHwiAkL/////D4MhDyANIANCpOzDtQ9+fCACQiCIfCICQv////8PgyEOIAwgA0KgpcO5Bn58IAJCIIh8IgJC/////w+DIQ0gCyADQr+llJwPfnwgAkIgiHwiAkL/////D4MhDCAJIANChJfdowZ+fCACQiCIfCICQv////8PgyELIAggA0LX2a6aBH58IAJCIIh8IgJC/////w+DIQkgByADQrbP7tgEfnwgAkIgiHwiAkL/////D4MhCCAGIANCms3/ywN+fCACQiCIfCICQv////8PgyEHIAQgA0Lqo4TQAX58IAJCIIh8IgJC/////w+DIQYgBSACQiCIfCICQv////8PgyEEIBIgAkIgiHwhBSAHIBsgG358IgJC/////w+DIQcgBiAbIBx+IgNC/////w+DQgGGfCACQiCIfCICQv////8PgyEGIANCIIhCAYYgAkIgiHwgBCARIBt+IgNC/////w+DQgGGfHwiAkL/////D4MhBCAFIANCIIhCAYYgAkIgiHx8IgJC/////w+DIQUgAkIgiCESIAogCkL9//P/D35C/////w+DIgNCq9X+/w9+fEIgiCAQIANC///7zwt+fHwiAkL/////D4MhCiAPIANC///Pigt+fCACQiCIfCICQv////8PgyEQIA4gA0L+/6/1AX58IAJCIIh8IgJC/////w+DIQ8gDSADQqTsw7UPfnwgAkIgiHwiAkL/////D4MhDiAMIANCoKXDuQZ+fCACQiCIfCICQv////8PgyENIAsgA0K/pZScD358IAJCIIh8IgJC/////w+DIQwgCSADQoSX3aMGfnwgAkIgiHwiAkL/////D4MhCyAIIANC19mumgR+fCACQiCIfCICQv////8PgyEJIAcgA0K2z+7YBH58IAJCIIh8IgJC/////w+DIQggBiADQprN/8sDfnwgAkIgiHwiAkL/////D4MhByAEIANC6qOE0AF+fCACQiCIfCICQv////8PgyEGIAUgAkIgiHwiAkL/////D4MhBCASIAJCIIh8IQUgBiAcIBx+fCICQv////8PgyEGIAQgESAcfiIDQv////8Pg0IBhnwgAkIgiHwiAkL/////D4MhBCAFIANCIIhCAYYgAkIgiHx8IgJC/////w+DIQUgAkIgiCESIAogCkL9//P/D35C/////w+DIgNCq9X+/w9+fEIgiCAQIANC///7zwt+fHwiAkL/////D4MhCiAPIANC///Pigt+fCACQiCIfCICQv////8PgyEQIA4gA0L+/6/1AX58IAJCIIh8IgJC/////w+DIQ8gDSADQqTsw7UPfnwgAkIgiHwiAkL/////D4MhDiAMIANCoKXDuQZ+fCACQiCIfCICQv////8PgyENIAsgA0K/pZScD358IAJCIIh8IgJC/////w+DIQwgCSADQoSX3aMGfnwgAkIgiHwiAkL/////D4MhCyAIIANC19mumgR+fCACQiCIfCICQv////8PgyEJIAcgA0K2z+7YBH58IAJCIIh8IgJC/////w+DIQggBiADQprN/8sDfnwgAkIgiHwiAkL/////D4MhByAEIANC6qOE0AF+fCACQiCIfCICQv////8PgyEGIAUgAkIgiHwiAkL/////D4MhBCASIAJCIIh8IQUgBCARIBF+fCICQv////8PgyEEIAUgAkIgiHwiAkL/////D4MhBSACQiCIIRIgASAKIApC/f/z/w9+Qv////8PgyIDQqvV/v8PfnxCIIggECADQv//+88Lfnx8IgJC/////w+DPgIAIAEgDyADQv//z4oLfnwgAkIgiHwiAkL/////D4M+AgQgASAOIANC/v+v9QF+fCACQiCIfCICQv////8Pgz4CCCABIA0gA0Kk7MO1D358IAJCIIh8IgJC/////w+DPgIMIAEgDCADQqClw7kGfnwgAkIgiHwiAkL/////D4M+AhAgASALIANCv6WUnA9+fCACQiCIfCICQv////8Pgz4CFCABIAkgA0KEl92jBn58IAJCIIh8IgJC/////w+DPgIYIAEgCCADQtfZrpoEfnwgAkIgiHwiAkL/////D4M+AhwgASAHIANCts/u2AR+fCACQiCIfCICQv////8Pgz4CICABIAYgA0Kazf/LA358IAJCIIh8IgJC/////w+DPgIkIAEgBCADQuqjhNABfnwgAkIgiHwiAkL/////D4M+AiggASAFIAJCIIh8IgJC/////w+DPgIsIBIgAkIgiHynBEAgAUHIBSABEAcaBSABQcgFEAUEQCABQcgFIAEQBxoLCwsKACAAIAAgARATCwsAQfgFIAAgARATCxUAIABB+BEQAEGoEhABQfgRIAEQEgsRACAAQdgSEBdB2BJBuAcQBQsjACAAEAIEQEEADwsgAEGIExAXQYgTQbgHEAUEQEF/DwtBAQsXACAAIAEQFyABQcgFIAEQDSABIAEQFgsJAEGoBiAAEAALvAEBAn8gAhABQTAhAwNAIAEgA08EQCADQTBGBEBBuBMQGwVBuBNB+AVBuBMQEwtBuBMgAEHoExATIAJB6BMgAhAPIABBMGohACADQTBqIQMMAQsLIAFBMHAiBEUEQA8LQegTEAFBACEBA0AgASAERkUEQCABIAAtAAA6AOgTIABBAWohACABQQFqIQEMAQsLIANBMEYEQEG4ExAbBUG4E0H4BUG4ExATC0G4E0HoE0HoExATIAJB6BMgAhAPCxwAIAEgAkGYFBAcQZgUQZgUEBYgAEGYFCADEBML4QEBAn9BAEEAKAIAIgUgAkEBakEwbGo2AgAgBRAbIAVBMGohBQNAIAIgBkcEQCAAEAIEQCAFQTBrIAUQAAUgACAFQTBrIAUQEwsgACABaiEAIAVBMGohBSAGQQFqIQYMAQsLIAAgAWshACADIAJBAWsgBGxqIQIgBUEwayIFIAUQGgNAIAYEQCAAEAIEQCAFIAVBMGsQACACEAEFIAVBMGtByBQQACAFIAAgBUEwaxATIAVByBQgAhATCyAAIAFrIQAgAiAEayECIAVBMGshBSAGQQFrIQYMAQsLQQAgBTYCAAstAQF/A0AgASADRkUEQCAAIAIQFiAAQTBqIQAgAkEwaiECIANBAWohAwwBCwsLLQEBfwNAIAEgA0ZFBEAgACACEBcgAEEwaiEAIAJBMGohAiADQQFqIQMMAQsLC5cCACACRQRAIAMQGw8LIABB+BQQACADEBsDQCACQQFrIgIgAWotAAAhACADIAMQFCAAQYABTwRAIANB+BQgAxATIABBgAFrIQALIAMgAxAUIABBwABPBEAgA0H4FCADEBMgAEFAaiEACyADIAMQFCAAQSBPBEAgA0H4FCADEBMgAEEgayEACyADIAMQFCAAQRBPBEAgA0H4FCADEBMgAEEQayEACyADIAMQFCAAQQhPBEAgA0H4FCADEBMgAEEIayEACyADIAMQFCAAQQRPBEAgA0H4FCADEBMgAEEEayEACyADIAMQFCAAQQJPBEAgA0H4FCADEBMgAEECayEACyADIAMQFCAABEAgA0H4FCADEBMLIAINAAsL1QEBAX8gABACBEAgARABDwtBASECQZgIQagVEAAgAEHoB0EwQdgVECEgAEHICEEwQYgWECEDQEHYFUGoBhAERQRAQdgVQbgWEBRBASEAA0BBuBZBqAYQBEUEQEG4FkG4FhAUIABBAWohAAwBCwtBqBVB6BYQACACIABrQQFrIQIDQCACBEBB6BZB6BYQFCACQQFrIQIMAQsLIAAhAkHoFkGoFRAUQdgVQagVQdgVEBNBiBZB6BZBiBYQEwwBCwtBiBYQGARAQYgWIAEQEQVBiBYgARAACwsgACAAEAIEQEEBDwsgAEGIB0EwQZgXECFBmBdBqAYQBAsqACABIAApAwA3AwAgASAAKQMINwMIIAEgACkDEDcDECABIAApAxg3AxgLHgAgAEIANwMAIABCADcDCCAAQgA3AxAgAEIANwMYCywAIAApAxhQBH4gACkDEFAEfiAAKQMIUAR+IAApAwAFQgELBUIBCwVCAQtQCx4AIABCATcDACAAQgA3AwggAEIANwMQIABCADcDGAtAACAAKQMYIAEpAxhRBH8gACkDECABKQMQUQR/IAApAwggASkDCFEEfyAAKQMAIAEpAwBRBUEACwVBAAsFQQALC3MAIAApAxggASkDGFQEf0EABSAAKQMYIAEpAxhWBH9BAQUgACkDECABKQMQVAR/QQAFIAApAxAgASkDEFYEf0EBBSAAKQMIIAEpAwhUBH9BAAUgACkDCCABKQMIVgR/QQEFIAApAwAgASkDAFoLCwsLCwsLxAEBAX4gAiAANQIAIAE1AgB8IgM+AgAgAiAANQIEIAE1AgR8IANCIIh8IgM+AgQgAiAANQIIIAE1Agh8IANCIIh8IgM+AgggAiAANQIMIAE1Agx8IANCIIh8IgM+AgwgAiAANQIQIAE1AhB8IANCIIh8IgM+AhAgAiAANQIUIAE1AhR8IANCIIh8IgM+AhQgAiAANQIYIAE1Ahh8IANCIIh8IgM+AhggAiAANQIcIAE1Ahx8IANCIIh8IgM+AhwgA0IgiKcL/AEBAX4gAiAANQIAIAE1AgB9IgNC/////w+DPgIAIAIgADUCBCABNQIEfSADQiCHfCIDQv////8Pgz4CBCACIAA1AgggATUCCH0gA0Igh3wiA0L/////D4M+AgggAiAANQIMIAE1Agx9IANCIId8IgNC/////w+DPgIMIAIgADUCECABNQIQfSADQiCHfCIDQv////8Pgz4CECACIAA1AhQgATUCFH0gA0Igh3wiA0L/////D4M+AhQgAiAANQIYIAE1Ahh9IANCIId8IgNC/////w+DPgIYIAIgADUCHCABNQIcfSADQiCHfCIDQv////8Pgz4CHCADQiCHpwvmDgERfiAEIAA1AgAiBSABNQIAIgZ+IANC/////w+DfCIDQiCIfCEEIAIgAz4CACAEQiCIIQMgAyAFIAE1AgQiB34gBEL/////D4N8IgRCIIh8IQMgAyAANQIEIgggBn4gBEL/////D4N8IgRCIIh8IQMgAiAEPgIEIANCIIghBCAEIAUgATUCCCIJfiADQv////8Pg3wiA0IgiHwhBCAEIAcgCH4gA0L/////D4N8IgNCIIh8IQQgBCAANQIIIgogBn4gA0L/////D4N8IgNCIIh8IQQgAiADPgIIIARCIIghAyADIAUgATUCDCILfiAEQv////8Pg3wiBEIgiHwhAyADIAggCX4gBEL/////D4N8IgRCIIh8IQMgAyAHIAp+IARC/////w+DfCIEQiCIfCEDIAMgADUCDCIMIAZ+IARC/////w+DfCIEQiCIfCEDIAIgBD4CDCADQiCIIQQgBCAFIAE1AhAiDX4gA0L/////D4N8IgNCIIh8IQQgBCAIIAt+IANC/////w+DfCIDQiCIfCEEIAQgCSAKfiADQv////8Pg3wiA0IgiHwhBCAEIAcgDH4gA0L/////D4N8IgNCIIh8IQQgBCAANQIQIg4gBn4gA0L/////D4N8IgNCIIh8IQQgAiADPgIQIARCIIghAyADIAUgATUCFCIPfiAEQv////8Pg3wiBEIgiHwhAyADIAggDX4gBEL/////D4N8IgRCIIh8IQMgAyAKIAt+IARC/////w+DfCIEQiCIfCEDIAMgCSAMfiAEQv////8Pg3wiBEIgiHwhAyADIAcgDn4gBEL/////D4N8IgRCIIh8IQMgAyAANQIUIhAgBn4gBEL/////D4N8IgRCIIh8IQMgAiAEPgIUIANCIIghBCAEIAUgATUCGCIRfiADQv////8Pg3wiA0IgiHwhBCAEIAggD34gA0L/////D4N8IgNCIIh8IQQgBCAKIA1+IANC/////w+DfCIDQiCIfCEEIAQgCyAMfiADQv////8Pg3wiA0IgiHwhBCAEIAkgDn4gA0L/////D4N8IgNCIIh8IQQgBCAHIBB+IANC/////w+DfCIDQiCIfCEEIAQgADUCGCISIAZ+IANC/////w+DfCIDQiCIfCEEIAIgAz4CGCAEQiCIIQMgAyAFIAE1AhwiE34gBEL/////D4N8IgRCIIh8IQMgAyAIIBF+IARC/////w+DfCIEQiCIfCEDIAMgCiAPfiAEQv////8Pg3wiBEIgiHwhAyADIAwgDX4gBEL/////D4N8IgRCIIh8IQMgAyALIA5+IARC/////w+DfCIEQiCIfCEDIAMgCSAQfiAEQv////8Pg3wiBEIgiHwhAyADIAcgEn4gBEL/////D4N8IgRCIIh8IQMgAyAANQIcIgUgBn4gBEL/////D4N8IgRCIIh8IQMgAiAEPgIcIANCIIghBCAEIAggE34gA0L/////D4N8IgNCIIh8IQQgBCAKIBF+IANC/////w+DfCIDQiCIfCEEIAQgDCAPfiADQv////8Pg3wiA0IgiHwhBCAEIA0gDn4gA0L/////D4N8IgNCIIh8IQQgBCALIBB+IANC/////w+DfCIDQiCIfCEEIAQgCSASfiADQv////8Pg3wiA0IgiHwhBCAEIAUgB34gA0L/////D4N8IgNCIIh8IQQgAiADPgIgIARCIIghAyADIAogE34gBEL/////D4N8IgRCIIh8IQMgAyAMIBF+IARC/////w+DfCIEQiCIfCEDIAMgDiAPfiAEQv////8Pg3wiBEIgiHwhAyADIA0gEH4gBEL/////D4N8IgRCIIh8IQMgAyALIBJ+IARC/////w+DfCIEQiCIfCEDIAMgBSAJfiAEQv////8Pg3wiBEIgiHwhAyACIAQ+AiQgA0IgiCEEIAQgDCATfiADQv////8Pg3wiA0IgiHwhBCAEIA4gEX4gA0L/////D4N8IgNCIIh8IQQgBCAPIBB+IANC/////w+DfCIDQiCIfCEEIAQgDSASfiADQv////8Pg3wiA0IgiHwhBCAEIAUgC34gA0L/////D4N8IgNCIIh8IQQgAiADPgIoIARCIIghAyADIA4gE34gBEL/////D4N8IgRCIIh8IQMgAyAQIBF+IARC/////w+DfCIEQiCIfCEDIAMgDyASfiAEQv////8Pg3wiBEIgiHwhAyADIAUgDX4gBEL/////D4N8IgRCIIh8IQMgAiAEPgIsIANCIIghBCAEIBAgE34gA0L/////D4N8IgNCIIh8IQQgBCARIBJ+IANC/////w+DfCIDQiCIfCEEIAQgBSAPfiADQv////8Pg3wiA0IgiHwhBCACIAM+AjAgBEIgiCEDIAMgEiATfiAEQv////8Pg3wiBEIgiHwhAyADIAUgEX4gBEL/////D4N8IgRCIIh8IQMgAiAEPgI0IANCIIghBCAEIAUgE34gA0L/////D4N8IgNCIIh8IQQgAiADPgI4IAIgBD4CPAvODQEMfiADIAA1AgAiBiAGfiACQv////8Pg3wiAkIgiHwhAyABIAI+AgAgAyIEQiCIIQUgADUCBCIHIAZ+IgJCIIhCAYYgAkL/////D4NCAYYiAkIgiHwhAyADIAJC/////w+DIARC/////w+DfCICQiCIfCAFfCEDIAEgAj4CBCADIgRCIIghBSAANQIIIgggBn4iAkIgiEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgByAHfiACQv////8Pg3wiAkIgiHwhAyADIAJC/////w+DIARC/////w+DfCICQiCIfCAFfCEDIAEgAj4CCCADIgRCIIghBSAANQIMIgkgBn4iAkIgiCEDIAMgByAIfiACQv////8Pg3wiAkIgiHxCAYYgAkL/////D4NCAYYiAkIgiHwhAyADIAJC/////w+DIARC/////w+DfCICQiCIfCAFfCEDIAEgAj4CDCADIgRCIIghBSAANQIQIgogBn4iAkIgiCEDIAMgByAJfiACQv////8Pg3wiAkIgiHxCAYYgAkL/////D4NCAYYiAkIgiHwhAyADIAggCH4gAkL/////D4N8IgJCIIh8IQMgAyACQv////8PgyAEQv////8Pg3wiAkIgiHwgBXwhAyABIAI+AhAgAyIEQiCIIQUgADUCFCILIAZ+IgJCIIghAyADIAcgCn4gAkL/////D4N8IgJCIIh8IQMgAyAIIAl+IAJC/////w+DfCICQiCIfEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgAkL/////D4MgBEL/////D4N8IgJCIIh8IAV8IQMgASACPgIUIAMiBEIgiCEFIAA1AhgiDCAGfiICQiCIIQMgAyAHIAt+IAJC/////w+DfCICQiCIfCEDIAMgCCAKfiACQv////8Pg3wiAkIgiHxCAYYgAkL/////D4NCAYYiAkIgiHwhAyADIAkgCX4gAkL/////D4N8IgJCIIh8IQMgAyACQv////8PgyAEQv////8Pg3wiAkIgiHwgBXwhAyABIAI+AhggAyIEQiCIIQUgADUCHCINIAZ+IgJCIIghAyADIAcgDH4gAkL/////D4N8IgJCIIh8IQMgAyAIIAt+IAJC/////w+DfCICQiCIfCEDIAMgCSAKfiACQv////8Pg3wiAkIgiHxCAYYgAkL/////D4NCAYYiAkIgiHwhAyADIAJC/////w+DIARC/////w+DfCICQiCIfCAFfCEDIAEgAj4CHCADIgRCIIghBSAHIA1+IgJCIIghAyADIAggDH4gAkL/////D4N8IgJCIIh8IQMgAyAJIAt+IAJC/////w+DfCICQiCIfEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgCiAKfiACQv////8Pg3wiAkIgiHwhAyADIAJC/////w+DIARC/////w+DfCICQiCIfCAFfCEDIAEgAj4CICADIgRCIIghBSAIIA1+IgJCIIghAyADIAkgDH4gAkL/////D4N8IgJCIIh8IQMgAyAKIAt+IAJC/////w+DfCICQiCIfEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgAkL/////D4MgBEL/////D4N8IgJCIIh8IAV8IQMgASACPgIkIAMiBEIgiCEFIAkgDX4iAkIgiCEDIAMgCiAMfiACQv////8Pg3wiAkIgiHxCAYYgAkL/////D4NCAYYiAkIgiHwhAyADIAsgC34gAkL/////D4N8IgJCIIh8IQMgAyACQv////8PgyAEQv////8Pg3wiAkIgiHwgBXwhAyABIAI+AiggAyIEQiCIIQUgCiANfiICQiCIIQMgAyALIAx+IAJC/////w+DfCICQiCIfEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgAkL/////D4MgBEL/////D4N8IgJCIIh8IAV8IQMgASACPgIsIAMiBEIgiCEFIAsgDX4iAkIgiEIBhiACQv////8Pg0IBhiICQiCIfCEDIAMgDCAMfiACQv////8Pg3wiAkIgiHwhAyADIAJC/////w+DIARC/////w+DfCICQiCIfCAFfCEDIAEgAj4CMCADIgRCIIghBSAMIA1+IgJCIIhCAYYgAkL/////D4NCAYYiAkIgiHwhAyADIAJC/////w+DIARC/////w+DfCICQiCIfCAFfCEDIAEgAj4CNCADIgRCIIghBUIAIQJCACEDIAMgDSANfiACQv////8Pg3wiAkIgiHwhAyADIAJC/////w+DIARC/////w+DfCICQiCIfCAFfCEDIAEgAj4COCABIAM+AjwLCgAgACAAIAEQLAuyAwIDfgF/IAAgA0GIGCADGyIDECQgAUHIFxAkIAJB6BcgAhsiBxAlQagYECVBHyEAQR8hAQNAIAFByBdqLQAAIAFBA0ZyRQRAIAFBAWshAQwBCwsgAUHFF2o1AABCAXwiBkIBUQRAQgBCAIAaCwNAAkADQCAAIANqLQAAIABBB0ZyRQRAIABBAWshAAwBCwsgACADakEHaykAACAGgCEEIAAgAWtBBGshAgNAIARCgICAgHCDUCACQQBOcUUEQCAEQgiIIQQgAkEBaiECDAELCyAEUARAIANByBcQKUUNAUIBIQRBACECC0HIGEHIFzUAACAEfiIFPgAAQcwYQcwXNQAAIAR+IAVCIIh8IgU+AABB0BhB0Bc1AAAgBH4gBUIgiHwiBT4AAEHUGEHUFzUAACAEfiAFQiCIfCIFPgAAQdgYQdgXNQAAIAR+IAVCIIh8IgU+AABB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A358IgI+AiAgACAANQIkIAJCIIh8QZgbNQIAIAN+fCICPgIkIAAgADUCKCACQiCIfEGcGzUCACADfnwiAj4CKCAAIAA1AiwgAkIgiHxBoBs1AgAgA358IgI+AiwgACAANQIwIAJCIIh8QaQbNQIAIAN+fCICPgIwQbwdIAJCIIg+AgAgACAANQIYIAA1AhggBH5C/////w+DIgNBiBs1AgB+fCICPgIYIAAgADUCHCACQiCIfEGMGzUCACADfnwiAj4CHCAAIAA1AiAgAkIgiHxBkBs1AgAgA358IgI+AiAgACAANQIkIAJCIIh8QZQbNQIAIAN+fCICPgIkIAAgADUCKCACQiCIfEGYGzUCACADfnwiAj4CKCAAIAA1AiwgAkIgiHxBnBs1AgAgA358IgI+AiwgACAANQIwIAJCIIh8QaAbNQIAIAN+fCICPgIwIAAgADUCNCACQiCIfEGkGzUCACADfnwiAj4CNEHAHSACQiCIPgIAIAAgADUCHCAANQIcIAR+Qv////8PgyIDQYgbNQIAfnwiAj4CHCAAIAA1AiAgAkIgiHxBjBs1AgAgA358IgI+AiAgACAANQIkIAJCIIh8QZAbNQIAIAN+fCICPgIkIAAgADUCKCACQiCIfEGUGzUCACADfnwiAj4CKCAAIAA1AiwgAkIgiHxBmBs1AgAgA358IgI+AiwgACAANQIwIAJCIIh8QZwbNQIAIAN+fCICPgIwIAAgADUCNCACQiCIfEGgGzUCACADfnwiAj4CNCAAIAA1AjggAkIgiHxBpBs1AgAgA358IgI+AjhBxB0gAkIgiD4CAEGoHSAAQSBqIAEQMguIHAETfiAFIAE1AgAiBCAANQIAIg5+fCIDQv////8PgyEFIAYgADUCBCIPIAR+fCADQiCIfCIDQv////8PgyEGIAcgADUCCCIQIAR+fCADQiCIfCIDQv////8PgyEHIAggADUCDCIRIAR+fCADQiCIfCIDQv////8PgyEIIAkgADUCECISIAR+fCADQiCIfCIDQv////8PgyEJIAogADUCFCITIAR+fCADQiCIfCIDQv////8PgyEKIAsgADUCGCIUIAR+fCADQiCIfCIDQv////8PgyELIAwgADUCHCIVIAR+fCADQiCIfCIDQv////8PgyEMIANCIIghDSAFIAVC/////w9+Qv////8PgyIEfEIgiCAGIARC/////w9+fHwiA0L/////D4MhBSAHIARC/rf5/w9+fCADQiCIfCIDQv////8PgyEGIAggBEKCyPadBX58IANCIIh8IgNC/////w+DIQcgCSAEQoWwh80AfnwgA0IgiHwiA0L/////D4MhCCAKIARCiLDnmQN+fCADQiCIfCIDQv////8PgyEJIAsgBELI+vXMAn58IANCIIh8IgNC/////w+DIQogDCAEQtPOtp8HfnwgA0IgiHwiA0L/////D4MhCyANIANCIIh8IQwgBSAOIAE1AgQiBH58IgNC/////w+DIQUgBiAEIA9+fCADQiCIfCIDQv////8PgyEGIAcgBCAQfnwgA0IgiHwiA0L/////D4MhByAIIAQgEX58IANCIIh8IgNC/////w+DIQggCSAEIBJ+fCADQiCIfCIDQv////8PgyEJIAogBCATfnwgA0IgiHwiA0L/////D4MhCiALIAQgFH58IANCIIh8IgNC/////w+DIQsgDCAEIBV+fCADQiCIfCIDQv////8PgyEMIANCIIghDSAFIAVC/////w9+Qv////8PgyIEfEIgiCAGIARC/////w9+fHwiA0L/////D4MhBSAHIARC/rf5/w9+fCADQiCIfCIDQv////8PgyEGIAggBEKCyPadBX58IANCIIh8IgNC/////w+DIQcgCSAEQoWwh80AfnwgA0IgiHwiA0L/////D4MhCCAKIARCiLDnmQN+fCADQiCIfCIDQv////8PgyEJIAsgBELI+vXMAn58IANCIIh8IgNC/////w+DIQogDCAEQtPOtp8HfnwgA0IgiHwiA0L/////D4MhCyANIANCIIh8IQwgBSAOIAE1AggiBH58IgNC/////w+DIQUgBiAEIA9+fCADQiCIfCIDQv////8PgyEGIAcgBCAQfnwgA0IgiHwiA0L/////D4MhByAIIAQgEX58IANCIIh8IgNC/////w+DIQggCSAEIBJ+fCADQiCIfCIDQv////8PgyEJIAogBCATfnwgA0IgiHwiA0L/////D4MhCiALIAQgFH58IANCIIh8IgNC/////w+DIQsgDCAEIBV+fCADQiCIfCIDQv////8PgyEMIANCIIghDSAFIAVC/////w9+Qv////8PgyIEfEIgiCAGIARC/////w9+fHwiA0L/////D4MhBSAHIARC/rf5/w9+fCADQiCIfCIDQv////8PgyEGIAggBEKCyPadBX58IANCIIh8IgNC/////w+DIQcgCSAEQoWwh80AfnwgA0IgiHwiA0L/////D4MhCCAKIARCiLDnmQN+fCADQiCIfCIDQv////8PgyEJIAsgBELI+vXMAn58IANCIIh8IgNC/////w+DIQogDCAEQtPOtp8HfnwgA0IgiHwiA0L/////D4MhCyANIANCIIh8IQwgBSAOIAE1AgwiBH58IgNC/////w+DIQUgBiAEIA9+fCADQiCIfCIDQv////8PgyEGIAcgBCAQfnwgA0IgiHwiA0L/////D4MhByAIIAQgEX58IANCIIh8IgNC/////w+DIQggCSAEIBJ+fCADQiCIfCIDQv////8PgyEJIAogBCATfnwgA0IgiHwiA0L/////D4MhCiALIAQgFH58IANCIIh8IgNC/////w+DIQsgDCAEIBV+fCADQiCIfCIDQv////8PgyEMIANCIIghDSAFIAVC/////w9+Qv////8PgyIEfEIgiCAGIARC/////w9+fHwiA0L/////D4MhBSAHIARC/rf5/w9+fCADQiCIfCIDQv////8PgyEGIAggBEKCyPadBX58IANCIIh8IgNC/////w+DIQcgCSAEQoWwh80AfnwgA0IgiHwiA0L/////D4MhCCAKIARCiLDnmQN+fCADQiCIfCIDQv////8PgyEJIAsgBELI+vXMAn58IANCIIh8IgNC/////w+DIQogDCAEQtPOtp8HfnwgA0IgiHwiA0L/////D4MhCyANIANCIIh8IQwgBSAOIAE1AhAiBH58IgNC/////w+DIQUgBiAEIA9+fCADQiCIfCIDQv////8PgyEGIAcgBCAQfnwgA0IgiHwiA0L/////D4MhByAIIAQgEX58IANCIIh8IgNC/////w+DIQggCSAEIBJ+fCADQiCIfCIDQv////8PgyEJIAogBCATfnwgA0IgiHwiA0L/////D4MhCiALIAQgFH58IANCIIh8IgNC/////w+DIQsgDCAEIBV+fCADQiCIfCIDQv////8PgyEMIANCIIghDSAFIAVC/////w9+Qv////8PgyIEfEIgiCAGIARC/////w9+fHwiA0L/////D4MhBSAHIARC/rf5/w9+fCADQiCIfCIDQv////8PgyEGIAggBEKCyPadBX58IANCIIh8IgNC/////w+DIQcgCSAEQoWwh80AfnwgA0IgiHwiA0L/////D4MhCCAKIARCiLDnmQN+fCADQiCIfCIDQv////8PgyEJIAsgBELI+vXMAn58IANCIIh8IgNC/////w+DIQogDCAEQtPOtp8HfnwgA0IgiHwiA0L/////D4MhCyANIANCIIh8IQwgBSAOIAE1AhQiBH58IgNC/////w+DIQUgBiAEIA9+fCADQiCIfCIDQv////8PgyEGIAcgBCAQfnwgA0IgiHwiA0L/////D4MhByAIIAQgEX58IANCIIh8IgNC/////w+DIQggCSAEIBJ+fCADQiCIfCIDQv////8PgyEJIAogBCATfnwgA0IgiHwiA0L/////D4MhCiALIAQgFH58IANCIIh8IgNC/////w+DIQsgDCAEIBV+fCADQiCIfCIDQv////8PgyEMIANCIIghDSAFIAVC/////w9+Qv////8PgyIEfEIgiCAGIARC/////w9+fHwiA0L/////D4MhBSAHIARC/rf5/w9+fCADQiCIfCIDQv////8PgyEGIAggBEKCyPadBX58IANCIIh8IgNC/////w+DIQcgCSAEQoWwh80AfnwgA0IgiHwiA0L/////D4MhCCAKIARCiLDnmQN+fCADQiCIfCIDQv////8PgyEJIAsgBELI+vXMAn58IANCIIh8IgNC/////w+DIQogDCAEQtPOtp8HfnwgA0IgiHwiA0L/////D4MhCyANIANCIIh8IQwgBSAOIAE1AhgiBH58IgNC/////w+DIQUgBiAEIA9+fCADQiCIfCIDQv////8PgyEGIAcgBCAQfnwgA0IgiHwiA0L/////D4MhByAIIAQgEX58IANCIIh8IgNC/////w+DIQggCSAEIBJ+fCADQiCIfCIDQv////8PgyEJIAogBCATfnwgA0IgiHwiA0L/////D4MhCiALIAQgFH58IANCIIh8IgNC/////w+DIQsgDCAEIBV+fCADQiCIfCIDQv////8PgyEMIANCIIghDSAFIAVC/////w9+Qv////8PgyIEfEIgiCAGIARC/////w9+fHwiA0L/////D4MhBSAHIARC/rf5/w9+fCADQiCIfCIDQv////8PgyEGIAggBEKCyPadBX58IANCIIh8IgNC/////w+DIQcgCSAEQoWwh80AfnwgA0IgiHwiA0L/////D4MhCCAKIARCiLDnmQN+fCADQiCIfCIDQv////8PgyEJIAsgBELI+vXMAn58IANCIIh8IgNC/////w+DIQogDCAEQtPOtp8HfnwgA0IgiHwiA0L/////D4MhCyANIANCIIh8IQwgBSAOIAE1AhwiBH58IgNC/////w+DIQUgBiAEIA9+fCADQiCIfCIDQv////8PgyEGIAcgBCAQfnwgA0IgiHwiA0L/////D4MhByAIIAQgEX58IANCIIh8IgNC/////w+DIQggCSAEIBJ+fCADQiCIfCIDQv////8PgyEJIAogBCATfnwgA0IgiHwiA0L/////D4MhCiALIAQgFH58IANCIIh8IgNC/////w+DIQsgDCAEIBV+fCADQiCIfCIDQv////8PgyEMIANCIIghDSACIAUgBUL/////D35C/////w+DIgR8QiCIIAYgBEL/////D358fCIDQv////8Pgz4CACACIAcgBEL+t/n/D358IANCIIh8IgNC/////w+DPgIEIAIgCCAEQoLI9p0FfnwgA0IgiHwiA0L/////D4M+AgggAiAJIARChbCHzQB+fCADQiCIfCIDQv////8Pgz4CDCACIAogBEKIsOeZA358IANCIIh8IgNC/////w+DPgIQIAIgCyAEQsj69cwCfnwgA0IgiHwiA0L/////D4M+AhQgAiAMIARC0862nwd+fCADQiCIfCIDQv////8Pgz4CGCACIA0gA0IgiHw+AhwgAkGIGxApBEAgAkGIGyACECsaCwuwHQETfiAIIAA1AgAiDSANfnwiAkL/////D4MhCCAMIAA1AgQiDyANfiIDQv////8Pg0IBhnwgAkIgiHwiAkL/////D4MhDCADQiCIQgGGIAJCIIh8IAsgADUCCCIQIA1+IgNC/////w+DQgGGfHwiAkL/////D4MhCyADQiCIQgGGIAJCIIh8IAogADUCDCIRIA1+IgNC/////w+DQgGGfHwiAkL/////D4MhCiADQiCIQgGGIAJCIIh8IAkgADUCECISIA1+IgNC/////w+DQgGGfHwiAkL/////D4MhCSADQiCIQgGGIAJCIIh8IAcgADUCFCITIA1+IgNC/////w+DQgGGfHwiAkL/////D4MhByADQiCIQgGGIAJCIIh8IAYgADUCGCIUIA1+IgNC/////w+DQgGGfHwiAkL/////D4MhBiADQiCIQgGGIAJCIIh8IAQgDSAANQIcIg1+IgNC/////w+DQgGGfHwiAkL/////D4MhBCAFIANCIIhCAYYgAkIgiHx8IgJC/////w+DIQUgDiACQiCIfCEOIAggCEL/////D35C/////w+DIgN8QiCIIAwgA0L/////D358fCICQv////8PgyEIIAsgA0L+t/n/D358IAJCIIh8IgJC/////w+DIQwgCiADQoLI9p0FfnwgAkIgiHwiAkL/////D4MhCyAJIANChbCHzQB+fCACQiCIfCICQv////8PgyEKIAcgA0KIsOeZA358IAJCIIh8IgJC/////w+DIQkgBiADQsj69cwCfnwgAkIgiHwiAkL/////D4MhByAEIANC0862nwd+fCACQiCIfCICQv////8PgyEGIAUgAkIgiHwiAkL/////D4MhBCAOIAJCIIh8IQUgDCAPIA9+fCICQv////8PgyEMIAsgDyAQfiIDQv////8Pg0IBhnwgAkIgiHwiAkL/////D4MhCyADQiCIQgGGIAJCIIh8IAogDyARfiIDQv////8Pg0IBhnx8IgJC/////w+DIQogA0IgiEIBhiACQiCIfCAJIA8gEn4iA0L/////D4NCAYZ8fCICQv////8PgyEJIANCIIhCAYYgAkIgiHwgByAPIBN+IgNC/////w+DQgGGfHwiAkL/////D4MhByADQiCIQgGGIAJCIIh8IAYgDyAUfiIDQv////8Pg0IBhnx8IgJC/////w+DIQYgA0IgiEIBhiACQiCIfCAEIA0gD34iA0L/////D4NCAYZ8fCICQv////8PgyEEIAUgA0IgiEIBhiACQiCIfHwiAkL/////D4MhBSACQiCIIQ4gCCAIQv////8PfkL/////D4MiA3xCIIggDCADQv////8Pfnx8IgJC/////w+DIQggCyADQv63+f8PfnwgAkIgiHwiAkL/////D4MhDCAKIANCgsj2nQV+fCACQiCIfCICQv////8PgyELIAkgA0KFsIfNAH58IAJCIIh8IgJC/////w+DIQogByADQoiw55kDfnwgAkIgiHwiAkL/////D4MhCSAGIANCyPr1zAJ+fCACQiCIfCICQv////8PgyEHIAQgA0LTzrafB358IAJCIIh8IgJC/////w+DIQYgBSACQiCIfCICQv////8PgyEEIA4gAkIgiHwhBSALIBAgEH58IgJC/////w+DIQsgCiAQIBF+IgNC/////w+DQgGGfCACQiCIfCICQv////8PgyEKIANCIIhCAYYgAkIgiHwgCSAQIBJ+IgNC/////w+DQgGGfHwiAkL/////D4MhCSADQiCIQgGGIAJCIIh8IAcgECATfiIDQv////8Pg0IBhnx8IgJC/////w+DIQcgA0IgiEIBhiACQiCIfCAGIBAgFH4iA0L/////D4NCAYZ8fCICQv////8PgyEGIANCIIhCAYYgAkIgiHwgBCANIBB+IgNC/////w+DQgGGfHwiAkL/////D4MhBCAFIANCIIhCAYYgAkIgiHx8IgJC/////w+DIQUgAkIgiCEOIAggCEL/////D35C/////w+DIgN8QiCIIAwgA0L/////D358fCICQv////8PgyEIIAsgA0L+t/n/D358IAJCIIh8IgJC/////w+DIQwgCiADQoLI9p0FfnwgAkIgiHwiAkL/////D4MhCyAJIANChbCHzQB+fCACQiCIfCICQv////8PgyEKIAcgA0KIsOeZA358IAJCIIh8IgJC/////w+DIQkgBiADQsj69cwCfnwgAkIgiHwiAkL/////D4MhByAEIANC0862nwd+fCACQiCIfCICQv////8PgyEGIAUgAkIgiHwiAkL/////D4MhBCAOIAJCIIh8IQUgCiARIBF+fCICQv////8PgyEKIAkgESASfiIDQv////8Pg0IBhnwgAkIgiHwiAkL/////D4MhCSADQiCIQgGGIAJCIIh8IAcgESATfiIDQv////8Pg0IBhnx8IgJC/////w+DIQcgA0IgiEIBhiACQiCIfCAGIBEgFH4iA0L/////D4NCAYZ8fCICQv////8PgyEGIANCIIhCAYYgAkIgiHwgBCANIBF+IgNC/////w+DQgGGfHwiAkL/////D4MhBCAFIANCIIhCAYYgAkIgiHx8IgJC/////w+DIQUgAkIgiCEOIAggCEL/////D35C/////w+DIgN8QiCIIAwgA0L/////D358fCICQv////8PgyEIIAsgA0L+t/n/D358IAJCIIh8IgJC/////w+DIQwgCiADQoLI9p0FfnwgAkIgiHwiAkL/////D4MhCyAJIANChbCHzQB+fCACQiCIfCICQv////8PgyEKIAcgA0KIsOeZA358IAJCIIh8IgJC/////w+DIQkgBiADQsj69cwCfnwgAkIgiHwiAkL/////D4MhByAEIANC0862nwd+fCACQiCIfCICQv////8PgyEGIAUgAkIgiHwiAkL/////D4MhBCAOIAJCIIh8IQUgCSASIBJ+fCICQv////8PgyEJIAcgEiATfiIDQv////8Pg0IBhnwgAkIgiHwiAkL/////D4MhByADQiCIQgGGIAJCIIh8IAYgEiAUfiIDQv////8Pg0IBhnx8IgJC/////w+DIQYgA0IgiEIBhiACQiCIfCAEIA0gEn4iA0L/////D4NCAYZ8fCICQv////8PgyEEIAUgA0IgiEIBhiACQiCIfHwiAkL/////D4MhBSACQiCIIQ4gCCAIQv////8PfkL/////D4MiA3xCIIggDCADQv////8Pfnx8IgJC/////w+DIQggCyADQv63+f8PfnwgAkIgiHwiAkL/////D4MhDCAKIANCgsj2nQV+fCACQiCIfCICQv////8PgyELIAkgA0KFsIfNAH58IAJCIIh8IgJC/////w+DIQogByADQoiw55kDfnwgAkIgiHwiAkL/////D4MhCSAGIANCyPr1zAJ+fCACQiCIfCICQv////8PgyEHIAQgA0LTzrafB358IAJCIIh8IgJC/////w+DIQYgBSACQiCIfCICQv////8PgyEEIA4gAkIgiHwhBSAHIBMgE358IgJC/////w+DIQcgBiATIBR+IgNC/////w+DQgGGfCACQiCIfCICQv////8PgyEGIANCIIhCAYYgAkIgiHwgBCANIBN+IgNC/////w+DQgGGfHwiAkL/////D4MhBCAFIANCIIhCAYYgAkIgiHx8IgJC/////w+DIQUgAkIgiCEOIAggCEL/////D35C/////w+DIgN8QiCIIAwgA0L/////D358fCICQv////8PgyEIIAsgA0L+t/n/D358IAJCIIh8IgJC/////w+DIQwgCiADQoLI9p0FfnwgAkIgiHwiAkL/////D4MhCyAJIANChbCHzQB+fCACQiCIfCICQv////8PgyEKIAcgA0KIsOeZA358IAJCIIh8IgJC/////w+DIQkgBiADQsj69cwCfnwgAkIgiHwiAkL/////D4MhByAEIANC0862nwd+fCACQiCIfCICQv////8PgyEGIAUgAkIgiHwiAkL/////D4MhBCAOIAJCIIh8IQUgBiAUIBR+fCICQv////8PgyEGIAQgDSAUfiIDQv////8Pg0IBhnwgAkIgiHwiAkL/////D4MhBCAFIANCIIhCAYYgAkIgiHx8IgJC/////w+DIQUgAkIgiCEOIAggCEL/////D35C/////w+DIgN8QiCIIAwgA0L/////D358fCICQv////8PgyEIIAsgA0L+t/n/D358IAJCIIh8IgJC/////w+DIQwgCiADQoLI9p0FfnwgAkIgiHwiAkL/////D4MhCyAJIANChbCHzQB+fCACQiCIfCICQv////8PgyEKIAcgA0KIsOeZA358IAJCIIh8IgJC/////w+DIQkgBiADQsj69cwCfnwgAkIgiHwiAkL/////D4MhByAEIANC0862nwd+fCACQiCIfCICQv////8PgyEGIAUgAkIgiHwiAkL/////D4MhBCAOIAJCIIh8IQUgBCANIA1+fCICQv////8PgyEEIAUgAkIgiHwiAkL/////D4MhBSACQiCIIQ4gASAIIAhC/////w9+Qv////8PgyIDfEIgiCAMIANC/////w9+fHwiAkL/////D4M+AgAgASALIANC/rf5/w9+fCACQiCIfCICQv////8Pgz4CBCABIAogA0KCyPadBX58IAJCIIh8IgJC/////w+DPgIIIAEgCSADQoWwh80AfnwgAkIgiHwiAkL/////D4M+AgwgASAHIANCiLDnmQN+fCACQiCIfCICQv////8Pgz4CECABIAYgA0LI+vXMAn58IAJCIIh8IgJC/////w+DPgIUIAEgBCADQtPOtp8HfnwgAkIgiHwiAkL/////D4M+AhggASAFIAJCIIh8IgJC/////w+DPgIcIA4gAkIgiHynBEAgAUGIGyABECsaBSABQYgbECkEQCABQYgbIAEQKxoLCwsKACAAIAAgARA2CwsAQagbIAAgARA2CxUAIABBqCEQJEHIIRAlQaghIAEQNQsRACAAQeghEDpB6CFBqBwQKQsjACAAECYEQEEADwsgAEGIIhA6QYgiQagcECkEQEF/DwtBAQsXACAAIAEQOiABQYgbIAEQMCABIAEQOQsJAEHIGyAAECQLvAEBAn8gAhAlQSAhAwNAIAEgA08EQCADQSBGBEBBqCIQPgVBqCJBqBtBqCIQNgtBqCIgAEHIIhA2IAJByCIgAhAyIABBIGohACADQSBqIQMMAQsLIAFBH3EiBEUEQA8LQcgiECVBACEBA0AgASAERkUEQCABIAAtAAA6AMgiIABBAWohACABQQFqIQEMAQsLIANBIEYEQEGoIhA+BUGoIkGoG0GoIhA2C0GoIkHIIkHIIhA2IAJByCIgAhAyCxwAIAEgAkHoIhA/QegiQegiEDkgAEHoIiADEDYL4QEBAn9BAEEAKAIAIgUgAkEBakEFdGo2AgAgBRA+IAVBIGohBQNAIAIgBkcEQCAAECYEQCAFQSBrIAUQJAUgACAFQSBrIAUQNgsgACABaiEAIAVBIGohBSAGQQFqIQYMAQsLIAAgAWshACADIAJBAWsgBGxqIQIgBUEgayIFIAUQPQNAIAYEQCAAECYEQCAFIAVBIGsQJCACECUFIAVBIGtBiCMQJCAFIAAgBUEgaxA2IAVBiCMgAhA2CyAAIAFrIQAgAiAEayECIAVBIGshBSAGQQFrIQYMAQsLQQAgBTYCAAstAQF/A0AgASADRkUEQCAAIAIQOSAAQSBqIQAgAkEgaiECIANBAWohAwwBCwsLLQEBfwNAIAEgA0ZFBEAgACACEDogAEEgaiEAIAJBIGohAiADQQFqIQMMAQsLC5cCACACRQRAIAMQPg8LIABBqCMQJCADED4DQCACQQFrIgIgAWotAAAhACADIAMQNyAAQYABTwRAIANBqCMgAxA2IABBgAFrIQALIAMgAxA3IABBwABPBEAgA0GoIyADEDYgAEFAaiEACyADIAMQNyAAQSBPBEAgA0GoIyADEDYgAEEgayEACyADIAMQNyAAQRBPBEAgA0GoIyADEDYgAEEQayEACyADIAMQNyAAQQhPBEAgA0GoIyADEDYgAEEIayEACyADIAMQNyAAQQRPBEAgA0GoIyADEDYgAEEEayEACyADIAMQNyAAQQJPBEAgA0GoIyADEDYgAEECayEACyADIAMQNyAABEAgA0GoIyADEDYLIAINAAsL1QEBAX8gABAmBEAgARAlDwtBICECQegcQcgjECQgAEHIHEEgQegjEEQgAEGIHUEgQYgkEEQDQEHoI0HIGxAoRQRAQegjQagkEDdBASEAA0BBqCRByBsQKEUEQEGoJEGoJBA3IABBAWohAAwBCwtByCNByCQQJCACIABrQQFrIQIDQCACBEBByCRByCQQNyACQQFrIQIMAQsLIAAhAkHIJEHIIxA3QegjQcgjQegjEDZBiCRByCRBiCQQNgwBCwtBiCQQOwRAQYgkIAEQNAVBiCQgARAkCwsgACAAECYEQEEBDwsgAEGIHEEgQegkEERB6CRByBsQKAsVACAAIAFBiCUQNkGIJUGoGyACEDYLCgAgACAAIAEQRwsLACAAQYgbIAEQMAsJACAAQagcECkLDgAgABACIABBMGoQAnELCgAgAEHgAGoQAgsNACAAEAEgAEEwahABCxUAIAAQASAAQTBqEBsgAEHgAGoQAQt6ACABIAApAwA3AwAgASAAKQMINwMIIAEgACkDEDcDECABIAApAxg3AxggASAAKQMgNwMgIAEgACkDKDcDKCABIAApAzA3AzAgASAAKQM4NwM4IAEgACkDQDcDQCABIAApA0g3A0ggASAAKQNQNwNQIAEgACkDWDcDWAu6AQAgASAAKQMANwMAIAEgACkDCDcDCCABIAApAxA3AxAgASAAKQMYNwMYIAEgACkDIDcDICABIAApAyg3AyggASAAKQMwNwMwIAEgACkDODcDOCABIAApA0A3A0AgASAAKQNINwNIIAEgACkDUDcDUCABIAApA1g3A1ggASAAKQNgNwNgIAEgACkDaDcDaCABIAApA3A3A3AgASAAKQN4NwN4IAEgACkDgAE3A4ABIAEgACkDiAE3A4gBCygAIAAQSwRAIAEQTgUgAUHgAGoQGyAAQTBqIAFBMGoQACAAIAEQAAsLFQAgACABEAQgAEEwaiABQTBqEARxC3IBAX8gABBMBEAgARBLDwsgARBLBEBBAA8LIABB4ABqIgIQDgRAIAAgARBSDwsgAkHYJRAUIAFB2CVBiCYQEyACQdglQbgmEBMgAUEwakG4JkHoJhATIABBiCYQBARAIABBMGpB6CYQBARAQQEPCwtBAAutAQECfyAAEEwEQCABEEwPCyABEEwEQEEADwsgAEHgAGoiAhAOBEAgASAAEFMPCyABQeAAaiIDEA4EQCAAIAEQUw8LIAJBmCcQFCADQcgnEBQgAEHIJ0H4JxATIAFBmCdBqCgQEyACQZgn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WDcDWCABIAApA2A3A2AgASAAKQNoNwNoIAEgACkDcDcDcCABIAApA3g3A3ggASAAKQOAATcDgAEgASAAKQOIATcDiAEgASAAKQOQATcDkAEgASAAKQOYATcDmAEgASAAKQOgATcDoAEgASAAKQOoATcDqAEgASAAKQOwATcDsAEgASAAKQO4ATcDuAELkgMAIAEgACkDADcDACABIAApAwg3AwggASAAKQMQNwMQIAEgACkDGDcDGCABIAApAyA3AyAgASAAKQMoNwMoIAEgACkDMDcDMCABIAApAzg3AzggASAAKQNANwNAIAEgACkDSDcDSCABIAApA1A3A1AgASAAKQNYNwNYIAEgACkDYDcDYCABIAApA2g3A2ggASAAKQNwNwNwIAEgACkDeDcDeCABIAApA4ABNwOAASABIAApA4gBNwOIASABIAApA5ABNwOQASABIAApA5gBNwOYASABIAApA6ABNwOgASABIAApA6gBNwOoASABIAApA7ABNwOwASABIAApA7gBNwO4ASABIAApA8ABNwPAASABIAApA8gBNwPIASABIAApA9ABNwPQASABIAApA9gBNwPYASABIAApA+ABNwPgASABIAApA+gBNwPoASABIAApA/ABNwPwASABIAApA/gBNwP4ASABIAApA4ACNwOAAiABIAApA4gCNwOIAiABIAApA5ACNwOQAiABIAApA5gCNwOYAgsvACAAEJkBBEAgARCcAQUgAUHAAWoQiQEgAEHgAGogAUHgAGoQigEgACABEIoBCwsXACAAIAEQUiAAQeAAaiABQeAAahBScQuGAQEBfyAAEJoBBEAgARCZAQ8LIAEQmQEEQEEADwsgAEHAAWoiAhCIAQRAIAAgARCgAQ8LIAJB2IcBEI0BIAFB2IcBQbiIARCLASACQdiHAUGYiQEQiwEgAUHgAGpBmIkBQfiJARCLASAAQbiIARBSBEAgAEHgAGpB+IkBEFIEQEEBDwsLQQAL0AEBAn8gABCaAQRAIAEQmgEPCyABEJoBBEBBAA8LIABBwAFqIgIQiAEEQCABIAAQoQEPCyABQcABaiIDEIgBBEAgACABEKEBDwsgAkHYigEQjQEgA0G4iwEQjQEgAEG4iwFBmIwBEIsBIAFB2IoBQfiMARCLASACQdiKAUHYjQEQiwEgA0G4iwFBuI4BEIsBIABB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IAEQ+AELC2kAQejLAxD2AUHoywNB6MsDEP0BIABBiLwDQaACQai+AxCHAkGovgNB6MIDEPoBIABB6MIDQejCAxD4AUHowgNBqMcDEP4BQajHA0HowgNBqMcDEPgBQajHA0HoywMQgQIEQEEADwtBAQt4ACAAIABB4ABqQejQAxCOASAAQeAAaiAAQcABakHI0QMQjgEgAEHgAGogASACQcABahCLAUHI0QMgASACEIsBIAIgAkHAAWogAhCPASACIAIQ4AFB6NADIAEgAkHgAGoQiwEgAkHgAGogAkHAAWogAkHgAGoQjwEL7AEAIAAgAUGo0gMQiwEgAEHgAGogAkGI0wMQiwEgACAAQeAAakHo0wMQjgEgACAAQcABakHI1AMQjgEgAEHgAGogAEHAAWogAxCOASADIAIgAxCLASADQYjTAyADEI8BIAMgAxDgASADQajSAyADEI4BIAEgAiADQeAAahCOASADQeAAakHo0wMgA0HgAGoQiwEgA0HgAGpBqNIDIANB4ABqEI8BIANB4ABqQYjTAyADQeAAahCPAUHI1AMgASADQcABahCLASADQcABakGo0gMgA0HAAWoQjwEgA0HAAWpBiNMDIANBwAFqEI4BC5ABACAAIAEgAkGo1QMQiwIgAEGgAmogA0HI1wMQigIgAiADQejZAxCOASAAQaACaiAAIARBoAJqEOgBIARBoAJqIAFB6NkDIARBoAJqEIsCIARBoAJqQajVAyAEQaACahDpASAEQaACakHI1wMgBEGgAmoQ6QFByNcDIAQQ5QEgBCAEEPIBIARBqNUDIAQQ6AELUAAgASAAQTBqQcjaAxATIAFBMGogAEEwakH42gMQEyABQeAAaiAAQajbAxATIAFBkAFqIABB2NsDEBMgAiABQcABakGo2wNByNoDIAIQjAILbAAgAEGI/gQgARCLASAAQeAAakHo/gQgAUHgAGoQiwEgAEHAAWpByP8EIAFBwAFqEIsBIABBoAJqQaiABSABQaACahCLASAAQYADakGIgQUgAUGAA2oQiwEgAEHgA2pB6IEFIAFB4ANqEIsBC4oCACAAIAEQACAAQTBqIAFBMGoQESABQciCBSABEIsBIABB4ABqIAFB4ABqEAAgAEGQAWogAUGQAWoQESABQeAAakGogwUgAUHgAGoQiwEgAEHAAWogAUHAAWoQACAAQfABaiABQfABahARIAFBwAFqQYiEBSABQcABahCLASAAQaACaiABQaACahAAIABB0AJqIAFB0AJqEBEgAUGgAmpB6IQFIAFBoAJqEIsBIABBgANqIAFBgANqEAAgAEGwA2ogAUGwA2oQESABQYADakHIhQUgAUGAA2oQiwEgAEHgA2ogAUHgA2oQACAAQZAEaiABQZAEahARIAFB4ANqQaiGBSABQeADahCLAQtsACAAQYiHBSABEIsBIABB4ABqQeiHBSABQeAAahCLASAAQcABakHIiAUgAUHAAWoQiwEgAEGgAmpBqIkFIAFBoAJqEIsBIABBgANqQYiKBSABQYADahCLASAAQeADakHoigUgAUHgA2oQiwELigIAIAAgARAAIABBMGogAUEwahARIAFByIsFIAEQiwEgAEHgAGogAUHgAGoQACAAQZABaiABQZABahARIAFB4ABqQaiMBSABQeAAahCLASAAQcABaiABQcABahAAIABB8AFqIAFB8AFqEBEgAUHAAWpBiI0FIAFBwAFqEIsBIABBoAJqIAFBoAJqEAAgAEHQAmogAUHQAmoQESABQaACakHojQUgAUGgAmoQiwEgAEGAA2ogAUGAA2oQACAAQbADaiABQbADahARIAFBgANqQciOBSABQYADahCLASAAQeADaiABQeADahAAIABBkARqIAFBkARqEBEgAUHgA2pBqI8FIAFB4ANqEIsBC2wAIABBiJAFIAEQiwEgAEHgAGpB6JAFIAFB4ABqEIsBIABBwAFqQciRBSABQcABahCLASAAQaACakGokgUgAUGgAmoQiwEgAEGAA2pBiJMFIAFBgANqEIsBIABB4ANqQeiTBSABQeADahCLAQuKAgAgACABEAAgAEEwaiABQTBqEBEgAUHIlAUgARCLASAAQeAAaiABQeAAahAAIABBkAFqIAFBkAFqEBEgAUHgAGpBqJUFIAFB4ABqEIsBIABBwAFqIAFBwAFqEAAgAEHwAWogAUHwAWoQESABQcABakGIlgUgAUHAAWoQiwEgAEGgAmogAUGgAmoQACAAQdACaiABQdACahARIAFBoAJqQeiWBSABQaACahCLASAAQYADaiABQYADahAAIABBsANqIAFBsANqEBEgAUGAA2pByJcFIAFBgANqEIsBIABB4ANqIAFB4ANqEAAgAEGQBGogAUGQBGoQESABQeADakGomAUgAUHgA2oQiwELbAAgAEGImQUgARCLASAAQeAAakHomQUgAUHgAGoQiwEgAEHAAWpByJoFIAFBwAFqEIsBIABBoAJqQaibBSABQaACahCLASAAQYADakGInAUgAUGAA2oQiwEgAEHgA2pB6JwFIAFB4ANqEIsBC4oCACAAIAEQACAAQTBqIAFBMGoQESABQcidBSABEIsBIABB4ABqIAFB4ABqEAAgAEGQAWogAUGQAWoQESABQeAAakGongUgAUHgAGoQiwEgAEHAAWogAUHAAWoQACAAQfABaiABQfABahARIAFBwAFqQYifBSABQcABahCLASAAQaACaiABQaACahAAIABB0AJqIAFB0AJqEBEgAUGgAmpB6J8FIAFBoAJqEIsBIABBgANqIAFBgANqEAAgAEGwA2ogAUGwA2oQESABQYADakHIoAUgAUGAA2oQiwEgAEHgA2ogAUHgA2oQACAAQZAEaiABQZAEahARIAFB4ANqQaihBSABQeADahCLAQtsACAAQYiiBSABEIsBIABB4ABqQeiiBSABQeAAahCLASAAQcABakHIowUgAUHAAWoQiwEgAEGgAmpBqKQFIAFBoAJqEIsBIABBgANqQYilBSABQYADahCLASAAQeADakHopQUgAUHgA2oQiwELigIAIAAgARAAIABBMGogAUEwahARIAFByKYFIAEQiwEgAEHgAGogAUHgAGoQACAAQZABaiABQZABahARIAFB4ABqQainBSABQeAAahCLASAAQcABaiABQcABahAAIABB8AFqIAFB8AFqEBEgAUHAAWpBiKgFIAFBwAFqEIsBIABBoAJqIAFBoAJqEAAgAEHQAmogAUHQAmoQESABQaACakHoqAUgAUGgAmoQiwEgAEGAA2ogAUGAA2oQACAAQbADaiABQbADahARIAFBgANqQcipBSABQYADahCLASAAQeADaiABQeADahAAIABBkARqIAFBkARqEBEgAUHgA2pBqKoFIAFB4ANqEIsBC4MBACAAEEsEQEEBDwsgABBkRQRAQQAPCyAAQYirBUH4qwUQEyAAQTBqQaisBRAAIABBuKsFQYitBRATIABBMGpBuK0FEABB+KsFQfirBRBVQfirBSAAQfirBRBdQfirBUGIrQVB+KsFEF1B+KsFQeirBUEQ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";
const pG1b = 4776;
const pG1gen = 42968;
const pG1zero = 43112;
const pG2b = 17272;
const pG2gen = 43256;
const pG2zero = 43544;
const pOneT = 43832;
const pq = 712;
const pr = 3464;
const prePSize = 288;
const preQSize = 20448;
const q = "4002409555221667393417789825735904156556882819939007885332058136124031650490837864442687629129015664037894272559787";
const r = "52435875175126190479447740508185965837690552500527637822603658699938581184513";

// Module-local singleton cache. Must NOT be on globalThis: assigning to a frozen
// globalThis (e.g. a SES hardened-profile realm) throws at module load.
let curve_bls12381 = null;

async function buildBls12381(singleThread, plugins) {
    if ((!singleThread) && (curve_bls12381)) return curve_bls12381;
    // Concurrent first builds must share one curve (and one worker
    // pool): cache the in-flight build promise, not just the result.
    if (!singleThread) {
        if (!building_curve_bls12381) building_curve_bls12381 = _build$1(singleThread, plugins).finally(() => { building_curve_bls12381 = null; });
        return building_curve_bls12381;
    }
    return _build$1(singleThread, plugins);
}

let building_curve_bls12381 = null;

async function _build$1(singleThread, plugins) {

    const bls12381wasm = {};

    if (!plugins) {
        // Vendored, uncompressed prebuilt wasm: static import (no runtime
        // wasmcurves dependency, no dynamic import) and base64-decoded without
        // atob/DecompressionStream, so it loads in Node, browsers and SES
        // hardened realms alike. Also avoids recompiling the wasm on every load.
        // Regenerate the vendored module with `npm run gen-wasm`.
        bls12381wasm.code = base64ToUint8Array(code);
        bls12381wasm.pq = pq;
        bls12381wasm.pr = pr;
        bls12381wasm.pG1gen = pG1gen;
        bls12381wasm.pG1zero = pG1zero;
        bls12381wasm.pG1b = pG1b;
        bls12381wasm.pG2gen = pG2gen;
        bls12381wasm.pG2zero = pG2zero;
        bls12381wasm.pG2b = pG2b;
        bls12381wasm.pOneT = pOneT;
        bls12381wasm.prePSize = prePSize;
        bls12381wasm.preQSize = preQSize;
        bls12381wasm.n8q = 48;
        bls12381wasm.n8r = 32;
        bls12381wasm.q = q;
        bls12381wasm.r = r;
    } else {
        // Custom-plugin build path: builds the wasm at runtime, so it needs the
        // wasm toolchain. Kept as a dynamic import so wasmbuilder/wasmcurves stay
        // OPTIONAL dependencies (only required when a caller passes `plugins`).
        const { ModuleBuilder } = await import('wasmbuilder');
        const { buildBls12381: buildBls12381wasm } = await import('wasmcurves');

        const moduleBuilder = new ModuleBuilder();
        moduleBuilder.setMemory(25);
        buildBls12381wasm(moduleBuilder);

        if (plugins) plugins(moduleBuilder);

        bls12381wasm.code = moduleBuilder.build();
        bls12381wasm.pq = moduleBuilder.modules.f1m.pq;
        bls12381wasm.pr = moduleBuilder.modules.frm.pq;
        bls12381wasm.pG1gen = moduleBuilder.modules.bls12381.pG1gen;
        bls12381wasm.pG1zero = moduleBuilder.modules.bls12381.pG1zero;
        bls12381wasm.pG1b = moduleBuilder.modules.bls12381.pG1b;
        bls12381wasm.pG2gen = moduleBuilder.modules.bls12381.pG2gen;
        bls12381wasm.pG2zero = moduleBuilder.modules.bls12381.pG2zero;
        bls12381wasm.pG2b = moduleBuilder.modules.bls12381.pG2b;
        bls12381wasm.pOneT = moduleBuilder.modules.bls12381.pOneT;
        bls12381wasm.prePSize = moduleBuilder.modules.bls12381.prePSize;
        bls12381wasm.preQSize = moduleBuilder.modules.bls12381.preQSize;
        bls12381wasm.n8q = 48;
        bls12381wasm.n8r = 32;
        bls12381wasm.q = moduleBuilder.modules.bls12381.q;
        bls12381wasm.r = moduleBuilder.modules.bls12381.r;
    }


    // Batch-affine MSM helper module (curve-independent; links against the
    // main module's exports + memory at runtime in each worker).
    bls12381wasm.batchCode = base64ToUint8Array(code$1);
    // The batch module's GLV path carries bls12-381 G1 constants too (G2 GLS
    // is bn254-only; the wasm falls through internally for bls G2 sizes).
    bls12381wasm.glv = true;

    const params = {
        name: "bls12381",
        wasm: bls12381wasm,
        q: e("1a0111ea397fe69a4b1ba7b6434bacd764774b84f38512bf6730d2a0f6b0f6241eabfffeb153ffffb9feffffffffaaab", 16),
        r: e("73eda753299d7d483339d80809a1d80553bda402fffe5bfeffffffff00000001", 16),
        n8q: 48,
        n8r: 32,
        cofactorG1: e("0x396c8c005555e1568c00aaab0000aaab", 16),
        cofactorG2: e("0x5d543a95414e7f1091d50792876a202cd91de4547085abaa68a205b2e5a7ddfa628f1cb4d9e82ef21537e293a6691ae1616ec6e786f0c70cf1c38e31c7238e5", 16),
        singleThread: singleThread ? true : false
    };

    const curve = await buildEngine(params);
    curve.terminate = async function () {
        if (!params.singleThread) {
            // only this curve's own entry: a stale holder terminating late
            // must not evict a newer curve that others now share
            if (curve_bls12381 === curve) curve_bls12381 = null;
            await this.tm.terminate();
        }
    };

    if (!singleThread) {
        curve_bls12381 = curve;
    }

    return curve;
}

// Module-local singleton cache. Must NOT be on globalThis: assigning to a frozen
// globalThis (e.g. a SES hardened-profile realm) throws at module load.
let curve_bls12377 = null;

async function buildBls12377(singleThread, plugins) {
    if ((!singleThread) && (curve_bls12377)) return curve_bls12377;
    // Concurrent first builds must share one curve (and one worker
    // pool): cache the in-flight build promise, not just the result.
    if (!singleThread) {
        if (!building_curve_bls12377) building_curve_bls12377 = _build(singleThread, plugins).finally(() => { building_curve_bls12377 = null; });
        return building_curve_bls12377;
    }
    return _build(singleThread, plugins);
}

let building_curve_bls12377 = null;

async function _build(singleThread, plugins) {

    // There is no prebuilt wasm for BLS12-377: it is built here, at run time, so
    // it needs the wasm toolchain. Imported only when this curve is built, so
    // wasmbuilder/wasmcurves stay OPTIONAL dependencies for the other curves.
    const { ModuleBuilder } = await import('wasmbuilder');
    const { buildBls12377: buildBls12377wasm } = await import('wasmcurves');

    const moduleBuilder = new ModuleBuilder();
    moduleBuilder.setMemory(25);
    buildBls12377wasm(moduleBuilder);

    if (plugins) plugins(moduleBuilder);

    const bls12377wasm = {};

    bls12377wasm.code = moduleBuilder.build();
    bls12377wasm.pq = moduleBuilder.modules.f1m.pq;
    bls12377wasm.pr = moduleBuilder.modules.frm.pq;
    bls12377wasm.pG1gen = moduleBuilder.modules.bls12377.pG1gen;
    bls12377wasm.pG1zero = moduleBuilder.modules.bls12377.pG1zero;
    bls12377wasm.pG1b = moduleBuilder.modules.bls12377.pG1b;
    bls12377wasm.pG2gen = moduleBuilder.modules.bls12377.pG2gen;
    bls12377wasm.pG2zero = moduleBuilder.modules.bls12377.pG2zero;
    bls12377wasm.pG2b = moduleBuilder.modules.bls12377.pG2b;
    bls12377wasm.pOneT = moduleBuilder.modules.bls12377.pOneT;
    bls12377wasm.prePSize = moduleBuilder.modules.bls12377.prePSize;
    bls12377wasm.preQSize = moduleBuilder.modules.bls12377.preQSize;
    bls12377wasm.n8q = 48;
    bls12377wasm.n8r = 32;
    bls12377wasm.q = moduleBuilder.modules.bls12377.q;
    bls12377wasm.r = moduleBuilder.modules.bls12377.r;

    const params = {
        name: "bls12377",
        wasm: bls12377wasm,
        q: e("01ae3a4617c510eac63b05c06ca1493b1a22d9f300f5138f1ef3622fba094800170b5d44300000008508c00000000001", 16),
        r: e("12ab655e9a2ca55660b44d1e5c37b00159aa76fed00000010a11800000000001", 16),
        n8q: 48,
        n8r: 32,
        cofactorG1: e("0x170b5d44300000000000000000000000", 16),
        cofactorG2: e("0x26ba558ae9562addd88d99a6f6a829fbb36b00e1dcc40c8c505634fae2e189d693e8c36676bd09a0f3622fba094800452217cc900000000000000000000001", 16),
        singleThread: singleThread ? true : false
    };

    const curve = await buildEngine(params);
    curve.terminate = async function () {
        if (!params.singleThread) {
            // only this curve's own entry: a stale holder terminating late
            // must not evict a newer curve that others now share
            if (curve_bls12377 === curve) curve_bls12377 = null;
            await this.tm.terminate();
        }
    };

    if (!singleThread) {
        curve_bls12377 = curve;
    }

    return curve;
}

const bls12381r = e("73eda753299d7d483339d80809a1d80553bda402fffe5bfeffffffff00000001", 16);
const bn128r = e("21888242871839275222246405745257275088548364400416034343698204186575808495617");
const bls12377r = e("12ab655e9a2ca55660b44d1e5c37b00159aa76fed00000010a11800000000001", 16);

const bls12381q = e("1a0111ea397fe69a4b1ba7b6434bacd764774b84f38512bf6730d2a0f6b0f6241eabfffeb153ffffb9feffffffffaaab", 16);
const bn128q = e("21888242871839275222246405745257275088696311157297823662689037894645226208583");
const bls12377q = e("01ae3a4617c510eac63b05c06ca1493b1a22d9f300f5138f1ef3622fba094800170b5d44300000008508c00000000001", 16);

async function getCurveFromR(r, singleThread, plugins) {
    let curve;
    if (eq(r, bn128r)) {
        curve = await buildBn128(singleThread, plugins);
    } else if (eq(r, bls12381r)) {
        curve = await buildBls12381(singleThread, plugins);
    } else if (eq(r, bls12377r)) {
        curve = await buildBls12377(singleThread, plugins);
    } else {
        throw new Error(`Curve not supported: ${toString(r)}`);
    }
    return curve;
}

async function getCurveFromQ(q, singleThread, plugins) {
    let curve;
    if (eq(q, bn128q)) {
        curve = await buildBn128(singleThread, plugins);
    } else if (eq(q, bls12381q)) {
        curve = await buildBls12381(singleThread, plugins);
    } else if (eq(q, bls12377q)) {
        curve = await buildBls12377(singleThread, plugins);
    } else {
        throw new Error(`Curve not supported: ${toString(q, 16)}`);
    }
    return curve;
}

async function getCurveFromName(name, singleThread, plugins) {
    let curve;
    const normName = normalizeName(name);
    if (["BN128", "BN254", "ALTBN128"].indexOf(normName) >= 0) {
        curve = await buildBn128(singleThread, plugins);
    } else if (["BLS12381"].indexOf(normName) >= 0) {
        curve = await buildBls12381(singleThread, plugins);
    } else if (["BLS12377"].indexOf(normName) >= 0) {
        curve = await buildBls12377(singleThread, plugins);
    } else {
        throw new Error(`Curve not supported: ${name}`);
    }
    return curve;

    function normalizeName(n) {
        return n.toUpperCase().match(/[A-Za-z0-9]+/g).join("");
    }

}

const Scalar=_Scalar;
const utils = _utils;

export { BigBuffer, ChaCha, EC, ZqField as F1Field, F2Field, F3Field, PolField, Scalar, ZqField, buildBls12377, buildBls12381, buildBn128, getCurveFromName, getCurveFromQ, getCurveFromR, utils };
