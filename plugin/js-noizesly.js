(function(_0x1001, _0x1002) {
    if (typeof define === 'function' && define.amd) {
        define([], _0x1002);
    } else if (typeof module === 'object' && module.exports) {
        module.exports = _0x1002();
    } else {
        _0x1001.NoizeslyEngine = _0x1002();
    }
}(typeof self !== 'undefined' ? self : this, function() {

    var _0x1003 = `
        var _0x2019 = 2048;
        var _0x201a = 512;
        var _0x201b = 1025;

        function _0x2001(_0x2002, _0x2003) {
            var _0x2004 = _0x2002.length;
            var _0x2005 = 1, _0x2006 = 0, _0x2007, _0x2008;
            for (; _0x2005 < _0x2004; _0x2005++) {
                _0x2007 = _0x2004 >> 1;
                for (; _0x2006 & _0x2007; _0x2007 >>= 1) _0x2006 ^= _0x2007;
                _0x2006 ^= _0x2007;
                if (_0x2005 < _0x2006) {
                    _0x2008 = _0x2002[_0x2005]; _0x2002[_0x2005] = _0x2002[_0x2006]; _0x2002[_0x2006] = _0x2008;
                    _0x2008 = _0x2003[_0x2005]; _0x2003[_0x2005] = _0x2003[_0x2006]; _0x2003[_0x2006] = _0x2008;
                }
            }
            for (var _0x2009 = 2; _0x2009 <= _0x2004; _0x2009 <<= 1) {
                var _0x200a = _0x2009 >> 1;
                var _0x200b = -2 * Math.PI / _0x2009;
                var _0x200c = Math.cos(_0x200b);
                var _0x200d = Math.sin(_0x200b);
                for (_0x2005 = 0; _0x2005 < _0x2004; _0x2005 += _0x2009) {
                    var _0x200e = 1, _0x200f = 0;
                    for (_0x2006 = 0; _0x2006 < _0x200a; _0x2006++) {
                        var _0x2010 = _0x2002[_0x2005 + _0x2006];
                        var _0x2011 = _0x2003[_0x2005 + _0x2006];
                        var _0x2012 = _0x2002[_0x2005 + _0x2006 + _0x200a] * _0x200e - _0x2003[_0x2005 + _0x2006 + _0x200a] * _0x200f;
                        var _0x2013 = _0x2002[_0x2005 + _0x2006 + _0x200a] * _0x200f + _0x2003[_0x2005 + _0x2006 + _0x200a] * _0x200e;
                        _0x2002[_0x2005 + _0x2006] = _0x2010 + _0x2012;
                        _0x2003[_0x2005 + _0x2006] = _0x2011 + _0x2013;
                        _0x2002[_0x2005 + _0x2006 + _0x200a] = _0x2010 - _0x2012;
                        _0x2003[_0x2005 + _0x2006 + _0x200a] = _0x2011 - _0x2013;
                        var _0x2014 = _0x200e * _0x200c - _0x200f * _0x200d;
                        var _0x2015 = _0x200e * _0x200d + _0x200f * _0x200c;
                        _0x200e = _0x2014;
                        _0x200f = _0x2015;
                    }
                }
            }
        }

        function _0x2016() {
            var _0x2017 = new Float32Array(_0x2019);
            for (var _0x2018 = 0; _0x2018 < _0x2019; _0x2018++) {
                _0x2017[_0x2018] = 0.5 * (1 - Math.cos(2 * Math.PI * _0x2018 / _0x2019));
            }
            return _0x2017;
        }

        function _0x201c(_0x201d) {
            var _0x201e = new Float32Array(_0x201b);
            for (var _0x201f = 0; _0x201f < _0x201b; _0x201f++) {
                var _0x2020 = _0x201f * _0x201d / _0x2019;
                var _0x2021;
                if (_0x2020 < 120) _0x2021 = 4.0;
                else if (_0x2020 < 300) _0x2021 = 4.0 + (2.2 - 4.0) * (_0x2020 - 120) / 180;
                else if (_0x2020 < 3500) _0x2021 = 1.25;
                else if (_0x2020 < 5000) _0x2021 = 1.25 + (2.2 - 1.25) * (_0x2020 - 3500) / 1500;
                else if (_0x2020 < 8000) _0x2021 = 2.2 + (3.5 - 2.2) * (_0x2020 - 5000) / 3000;
                else _0x2021 = 3.5;
                _0x201e[_0x201f] = _0x2021;
            }
            return _0x201e;
        }

        function _0x2022(_0x2023, _0x2024, _0x2025) {
            var _0x2026 = _0x2016();
            var _0x2027 = new Float32Array(_0x2019);
            var _0x2028 = new Float32Array(_0x2019);
            var _0x2029 = new Float32Array(_0x201b);
            var _0x202a = new Float32Array(_0x201b).fill(Infinity);
            var _0x202b = 20, _0x202c = 6;
            var _0x202d = [];
            for (var _0x203b = 0; _0x203b < _0x202c; _0x203b++) _0x202d.push(new Float32Array(_0x201b).fill(Infinity));
            var _0x202e = 0;
            var _0x202f = new Float32Array(_0x201b).fill(Infinity);
            var _0x2030 = 0, _0x2031 = Infinity, _0x2032 = Infinity;
            var _0x2033 = Math.max(1, Math.floor((_0x2023.length - _0x2019) / _0x201a) + 1);
            for (var _0x2034 = 0; _0x2034 < _0x2033; _0x2034++) {
                var _0x2035 = _0x2034 * _0x201a;
                for (var _0x2036 = 0; _0x2036 < _0x2019; _0x2036++) {
                    _0x2027[_0x2036] = (_0x2023[_0x2035 + _0x2036] || 0) * _0x2026[_0x2036];
                    _0x2028[_0x2036] = 0;
                }
                _0x2001(_0x2027, _0x2028);
                var _0x2037 = 0;
                for (var _0x2038 = 0; _0x2038 < _0x201b; _0x2038++) {
                    var _0x2039 = _0x2027[_0x2038] * _0x2027[_0x2038] + _0x2028[_0x2038] * _0x2028[_0x2038];
                    _0x2029[_0x2038] = 0.5 * _0x2029[_0x2038] + 0.5 * _0x2039;
                    if (_0x2029[_0x2038] < _0x202a[_0x2038]) _0x202a[_0x2038] = _0x2029[_0x2038];
                    if (_0x2038 >= 4 && _0x2038 <= 40) _0x2037 += _0x2039;
                }
                _0x2030 = 0.7 * _0x2030 + 0.3 * _0x2037;
                if (_0x2030 < _0x2031) _0x2031 = _0x2030;
                if ((_0x2034 + 1) % _0x202b === 0) {
                    _0x202d[_0x202e].set(_0x202a);
                    _0x202e = (_0x202e + 1) % _0x202c;
                    _0x202a.fill(Infinity);
                    for (_0x2038 = 0; _0x2038 < _0x201b; _0x2038++) {
                        var _0x203a = Infinity;
                        for (_0x203b = 0; _0x203b < _0x202c; _0x203b++) if (_0x202d[_0x203b][_0x2038] < _0x203a) _0x203a = _0x202d[_0x203b][_0x2038];
                        if (_0x203a < _0x202f[_0x2038]) _0x202f[_0x2038] = _0x203a;
                    }
                    if (_0x2031 < _0x2032) _0x2032 = _0x2031;
                    _0x2031 = Infinity;
                }
                if (_0x2034 % 128 === 0) {
                    self.postMessage({ type: 'analyzeProgress', id: _0x2025, framesDone: _0x2034, framesTotal: _0x2033 });
                }
            }
            for (_0x2038 = 0; _0x2038 < _0x201b; _0x2038++) {
                if (!isFinite(_0x202f[_0x2038]) || _0x202f[_0x2038] <= 0) _0x202f[_0x2038] = 1e-10;
            }
            if (!isFinite(_0x2032) || _0x2032 <= 0) _0x2032 = 1e-10;
            self.postMessage({ type: 'analyzeDone', id: _0x2025, n0: _0x202f, evMin0: _0x2032, framesTotal: _0x2033 }, [_0x202f.buffer]);
        }

        function _0x203c(_0x203d, _0x203e, _0x203f, _0x2040, _0x2041) {
            var _0x2042 = _0x203e.sampleRate;
            var _0x2043 = _0x2016();
            var _0x2044 = _0x201c(_0x2042);
            var _0x2045 = _0x203e.B - _0x203e.A;
            var _0x2046 = new Float32Array(_0x2045);
            var _0x2047 = new Float32Array(_0x2019);
            var _0x2048 = new Float32Array(_0x2019);
            var _0x2049 = new Float32Array(_0x201b);
            var _0x204a = new Float32Array(_0x201b);
            for (var _0x204b = 0; _0x204b < _0x201b; _0x204b++) _0x204a[_0x204b] = _0x203f[_0x204b] * 1.15;
            var _0x204c = new Float32Array(_0x201b);
            var _0x204d = new Float32Array(_0x201b);
            var _0x204e = new Float32Array(_0x201b);
            var _0x204f = 0.5;
            var _0x2050 = 0;
            var _0x2051 = 20, _0x2052 = 6;
            var _0x2053 = new Float32Array(_0x2052).fill(_0x2040);
            var _0x2054 = 0;
            var _0x2055 = Infinity;
            var _0x2056 = 0, _0x2057 = 0, _0x2058 = 0, _0x2059 = 0;
            for (var _0x205a = 0; _0x205a <= _0x203e.ownedEnd; _0x205a += _0x201a) {
                var _0x205b = _0x205a >= _0x203e.ownedStart;
                for (var _0x205c = 0; _0x205c < _0x2019; _0x205c++) {
                    _0x2047[_0x205c] = (_0x203d[_0x205a + _0x205c] || 0) * _0x2043[_0x205c];
                    _0x2048[_0x205c] = 0;
                }
                _0x2001(_0x2047, _0x2048);
                var _0x205d = 0;
                for (_0x204b = 0; _0x204b < _0x201b; _0x204b++) {
                    _0x2049[_0x204b] = _0x2047[_0x204b] * _0x2047[_0x204b] + _0x2048[_0x204b] * _0x2048[_0x204b];
                    if (_0x2049[_0x204b] < 1.6 * _0x204a[_0x204b]) _0x204a[_0x204b] = 0.93 * _0x204a[_0x204b] + 0.07 * _0x2049[_0x204b];
                    if (_0x204b >= 4 && _0x204b <= 40) _0x205d += _0x2049[_0x204b];
                }
                _0x2050 = 0.7 * _0x2050 + 0.3 * _0x205d;
                if (_0x2050 < _0x2055) _0x2055 = _0x2050;
                if (((_0x205a / _0x201a) + 1) % _0x2051 === 0) {
                    _0x2053[_0x2054] = _0x2055;
                    _0x2054 = (_0x2054 + 1) % _0x2052;
                    _0x2055 = Infinity;
                }
                var _0x205f = _0x2055;
                for (var _0x205e = 0; _0x205e < _0x2052; _0x205e++) if (_0x2053[_0x205e] < _0x205f) _0x205f = _0x2053[_0x205e];
                if (_0x205f < _0x2040 * 0.5) _0x205f = _0x2040 * 0.5;
                var _0x2060 = _0x2050 / (_0x205f * 1.2 + 1e-12);
                var _0x2061 = (_0x2060 - 1.8) / 1.7;
                if (_0x2061 < 0) _0x2061 = 0;
                if (_0x2061 > 1) _0x2061 = 1;
                _0x204f = _0x204f + (_0x2061 - _0x204f) * (_0x2061 > _0x204f ? 0.5 : 0.05);
                if (_0x204f > 0.5) _0x2058++;
                var _0x2062 = 0.05 + 0.95 * _0x204f;
                var _0x2063 = 20 * Math.log10(_0x2062);
                for (_0x204b = 0; _0x204b < _0x201b; _0x204b++) {
                    var _0x2066 = _0x2049[_0x204b] + 1e-12;
                    var _0x2067 = 1 - _0x2044[_0x204b] * _0x204a[_0x204b] / _0x2066;
                    if (_0x2067 < 9e-4) _0x2067 = 9e-4;
                    _0x204c[_0x204b] = Math.sqrt(_0x2067);
                }
                _0x204d[0] = 0.75 * _0x204c[0] + 0.25 * _0x204c[1];
                for (_0x204b = 1; _0x204b < _0x201b - 1; _0x204b++) {
                    _0x204d[_0x204b] = 0.25 * _0x204c[_0x204b - 1] + 0.5 * _0x204c[_0x204b] + 0.25 * _0x204c[_0x204b + 1];
                }
                _0x204d[_0x201b - 1] = 0.75 * _0x204c[_0x201b - 1] + 0.25 * _0x204c[_0x201b - 2];
                var _0x2064 = 0, _0x2065 = 0;
                for (_0x204b = 0; _0x204b < _0x201b; _0x204b++) {
                    var _0x2068 = Math.sqrt(_0x2049[_0x204b]);
                    var _0x2069 = Math.atan2(_0x2048[_0x204b], _0x2047[_0x204b]);
                    var _0x206a = 20 * Math.log10(_0x204d[_0x204b] + 1e-9);
                    var _0x206b = 0.6 * _0x204e[_0x204b] + 0.4 * _0x206a;
                    _0x204e[_0x204b] = _0x206b;
                    var _0x206c = Math.pow(10, (_0x206b + _0x2063) / 20);
                    var _0x206d = _0x2068 * _0x206c;
                    _0x2047[_0x204b] = _0x206d * Math.cos(_0x2069);
                    _0x2048[_0x204b] = _0x206d * Math.sin(_0x2069);
                    if (!_0x205b) continue;
                    _0x2064 += _0x2049[_0x204b];
                    _0x2065 += _0x206d * _0x206d;
                }
                if (_0x205b && _0x2061 < 0.5) {
                    _0x2056 += _0x2064;
                    _0x2057 += _0x2065;
                }
                if (_0x205b) {
                    for (_0x204b = 1; _0x204b < _0x2019 / 2; _0x204b++) {
                        _0x2047[_0x2019 - _0x204b] = _0x2047[_0x204b];
                        _0x2048[_0x2019 - _0x204b] = -_0x2048[_0x204b];
                    }
                    _0x2048[0] = 0;
                    _0x2048[_0x2019 / 2] = 0;
                    for (_0x205c = 0; _0x205c < _0x2019; _0x205c++) _0x2048[_0x205c] = -_0x2048[_0x205c];
                    _0x2001(_0x2047, _0x2048);
                    var _0x206e = _0x205a + _0x203e.g0 - _0x203e.A;
                    for (_0x205c = 0; _0x205c < _0x2019; _0x205c++) {
                        _0x2046[_0x206e + _0x205c] += (_0x2047[_0x205c] / _0x2019) * _0x2043[_0x205c];
                    }
                    _0x2059++;
                }
                if (_0x205b && _0x2059 % 64 === 0) {
                    self.postMessage({ type: 'chunkProgress', id: _0x2041, framesDone: _0x2059, framesTotal: _0x203e.framesTotal });
                }
            }
            self.postMessage({ type: 'chunkDone', id: _0x2041, seg: _0x2046, offset: _0x203e.A, nb: _0x2056, na: _0x2057, speechFrames: _0x2058, framesDone: _0x2059 }, [_0x2046.buffer]);
        }

        self.onmessage = function(_0x206f) {
            var _0x2070 = _0x206f.data;
            try {
                if (_0x2070.type === 'analyze') _0x2022(_0x2070.data, _0x2070.sampleRate, _0x2070.id);
                if (_0x2070.type === 'chunk') _0x203c(_0x2070.input, _0x2070.cfg, _0x2070.n0, _0x2070.evMin0, _0x2070.id);
            } catch (_0x2071) {
                self.postMessage({ type: 'error', id: _0x2070.id, message: _0x2071.message });
            }
        };
    `;

    function _0x1006(_0x1083, _0x1084, _0x1085) {
        for (var _0x1086 = 0; _0x1086 < _0x1085.length; _0x1086++) _0x1083.setUint8(_0x1084 + _0x1086, _0x1085.charCodeAt(_0x1086));
    }

    function _0x1005(_0x1087) {
        var _0x1088 = _0x1087.numberOfChannels;
        var _0x1089 = _0x1087.sampleRate;
        var _0x108a = _0x1088 * 2;
        var _0x108b = _0x1087.length;
        var _0x108c = _0x108b * _0x108a;
        var _0x108d = 44 + _0x108c;
        var _0x108e = new ArrayBuffer(_0x108d);
        var _0x108f = new DataView(_0x108e);
        _0x1006(_0x108f, 0, 'RIFF');
        _0x108f.setUint32(4, _0x108d - 8, true);
        _0x1006(_0x108f, 8, 'WAVE');
        _0x1006(_0x108f, 12, 'fmt ');
        _0x108f.setUint32(16, 16, true);
        _0x108f.setUint16(20, 1, true);
        _0x108f.setUint16(22, _0x1088, true);
        _0x108f.setUint32(24, _0x1089, true);
        _0x108f.setUint32(28, _0x1089 * _0x108a, true);
        _0x108f.setUint16(32, _0x108a, true);
        _0x108f.setUint16(34, 16, true);
        _0x1006(_0x108f, 36, 'data');
        _0x108f.setUint32(40, _0x108c, true);
        var _0x1090 = [];
        for (var _0x1091 = 0; _0x1091 < _0x1088; _0x1091++) _0x1090.push(_0x1087.getChannelData(_0x1091));
        var _0x1092 = 44;
        for (var _0x1093 = 0; _0x1093 < _0x108b; _0x1093++) {
            for (var _0x1094 = 0; _0x1094 < _0x1088; _0x1094++) {
                var _0x1095 = _0x1090[_0x1094][_0x1093];
                _0x1095 = Math.max(-1, Math.min(1, _0x1095));
                _0x1095 = _0x1095 < 0 ? _0x1095 * 0x8000 : _0x1095 * 0x7FFF;
                _0x108f.setInt16(_0x1092, _0x1095, true);
                _0x1092 += 2;
            }
        }
        return new Blob([_0x108e], { type: 'audio/wav' });
    }

    class _0x1004 {
        constructor(_0x1007) {
            this.options = Object.assign({ chunkSeconds: 30, maxWorkers: 2 }, _0x1007 || {});
            this._0x1008 = {};
            this._0x1009 = null;
        }
        on(_0x100a, _0x100b) {
            if (!this._0x1008[_0x100a]) this._0x1008[_0x100a] = [];
            this._0x1008[_0x100a].push(_0x100b);
            return this;
        }
        emit(_0x100a, _0x1096) {
            var _0x100c = this._0x1008[_0x100a] || [];
            for (var _0x100d = 0; _0x100d < _0x100c.length; _0x100d++) {
                try { _0x100c[_0x100d](_0x1096); } catch (_0x1082) { }
            }
        }
        _0x10aa(_0x100e, _0x100f, _0x1010, _0x1011) {
            this.emit('progress', Object.assign({ stage: _0x100e, percent: _0x100f, message: _0x1010 }, _0x1011 || {}));
        }
        _0x10af() {
            var _0x1012 = navigator.hardwareConcurrency || 2;
            var _0x1013 = navigator.deviceMemory || 4;
            if (_0x1012 >= 4 && _0x1013 >= 4) return Math.min(2, this.options.maxWorkers);
            return 1;
        }
        _0x10ab(_0x1014, _0x1015) {
            var _0x1016 = this._0x10ae(_0x1014, this._0x10ac(85, _0x1015, 0.7071));
            _0x1016 = this._0x10ae(_0x1016, this._0x10ac(85, _0x1015, 0.7071));
            return _0x1016;
        }
        _0x10ac(_0x1017, _0x1018, _0x1019) {
            var _0x101a = 2 * Math.PI * _0x1017 / _0x1018;
            var _0x101b = Math.cos(_0x101a);
            var _0x101c = Math.sin(_0x101a);
            var _0x101d = _0x101c / (2 * _0x1019);
            var _0x101e = 1 + _0x101d;
            return {
                b0: ((1 + _0x101b) / 2) / _0x101e,
                b1: (-(1 + _0x101b)) / _0x101e,
                b2: ((1 + _0x101b) / 2) / _0x101e,
                a1: (-2 * _0x101b) / _0x101e,
                a2: (1 - _0x101d) / _0x101e
            };
        }
        _0x10ad(_0x101f, _0x1020, _0x1021, _0x1022) {
            var _0x1023 = Math.pow(10, _0x1022 / 40);
            var _0x1024 = 2 * Math.PI * _0x101f / _0x1020;
            var _0x1025 = Math.cos(_0x1024);
            var _0x1026 = Math.sin(_0x1024);
            var _0x1027 = _0x1026 / (2 * _0x1021);
            var _0x1028 = 1 + _0x1027 / _0x1023;
            return {
                b0: (1 + _0x1027 * _0x1023) / _0x1028,
                b1: (-2 * _0x1025) / _0x1028,
                b2: (1 - _0x1027 * _0x1023) / _0x1028,
                a1: (-2 * _0x1025) / _0x1028,
                a2: (1 - _0x1027 / _0x1023) / _0x1028
            };
        }
        _0x10ae(_0x1029, _0x102a) {
            var _0x102b = new Float32Array(_0x1029.length);
            var _0x102c = 0, _0x102d = 0, _0x102e = 0, _0x102f = 0;
            for (var _0x1030 = 0; _0x1030 < _0x1029.length; _0x1030++) {
                var _0x1031 = _0x102a.b0 * _0x1029[_0x1030] + _0x102a.b1 * _0x102c + _0x102a.b2 * _0x102d - _0x102a.a1 * _0x102e - _0x102a.a2 * _0x102f;
                _0x102d = _0x102c; _0x102c = _0x1029[_0x1030];
                _0x102f = _0x102e; _0x102e = _0x1031;
                _0x102b[_0x1030] = _0x1031;
            }
            return _0x102b;
        }
        async process(_0x1032) {
            var _0x1033 = performance.now();
            var _0x1034 = (_0x1032 && _0x1032.name) ? _0x1032.name : 'audio';
            var _0x1035 = _0x1034.replace(/\.[^/.]+$/, '') || 'audio';
            var _0x1036 = _0x1035 + '_noizesly.wav';

            this._0x10aa('decoding', 2, 'Decoding audio file');
            if (!this._0x1009) {
                this._0x1009 = new (window.AudioContext || window.webkitAudioContext)();
            }
            var _0x1037 = await _0x1032.arrayBuffer();
            var _0x1038 = await this._0x1009.decodeAudioData(_0x1037);
            var _0x1039 = _0x1038.sampleRate;
            var _0x103a = _0x1038.numberOfChannels;
            var _0x103b = _0x1038.length;

            this._0x10aa('decoding', 5, 'Applying anti-rumble high-pass filter');
            var _0x103c = [];
            for (var _0x103d = 0; _0x103d < _0x103a; _0x103d++) {
                _0x103c.push(this._0x10ab(_0x1038.getChannelData(_0x103d).slice(), _0x1039));
            }

            var _0x103e = 2048;
            var _0x103f = 512;
            var _0x1040 = this._0x10af();
            var _0x1041 = URL.createObjectURL(new Blob([_0x1003], { type: 'application/javascript' }));
            var _0x1042 = [];
            for (var _0x1043 = 0; _0x1043 < _0x1040; _0x1043++) {
                _0x1042.push({ worker: new Worker(_0x1041), busy: false, taskId: -1 });
            }
            var _0x1044 = this;
            var _0x1045 = null;

            var _0x1046 = Math.max(1, Math.floor((_0x103b - _0x103e) / _0x103f) + 1);
            var _0x1047 = Math.max(_0x103e * 8, Math.floor(this.options.chunkSeconds * _0x1039));
            var _0x1048 = [];
            for (var _0x103d = 0; _0x103d < _0x103a; _0x103d++) {
                for (var _0x1049 = 0; _0x1049 < _0x103b; _0x1049 += _0x1047) {
                    var _0x104a = Math.min(_0x103b, _0x1049 + _0x1047);
                    var _0x104b = Math.max(0, _0x1049 - 4 * _0x103e);
                    var _0x104c = Math.max(0, _0x1049 - _0x103e);
                    var _0x104d = _0x104a;
                    var _0x104e = Math.max(0, _0x1049 - _0x103e) - _0x104b;
                    var _0x104f = Math.min(_0x104a - _0x103e, _0x103b - _0x103e);
                    var _0x1050 = _0x104f - _0x104b;
                    var _0x1051 = _0x1050 >= 0 ? Math.floor(_0x1050 / _0x103f) + 1 : 0;
                    if (_0x1051 > 0) {
                        _0x1048.push({ c: _0x103d, g0: _0x104b, A: _0x104c, B: _0x104d, ownedStart: _0x104e, ownedEnd: _0x1050, framesTotal: _0x1051, inputLen: _0x104a - _0x104b });
                    }
                }
            }
            var _0x1052 = _0x1046 + _0x1048.reduce(function(_0x1076, _0x1065) { return _0x1076 + _0x1065.framesTotal; }, 0);

            var _0x1053 = _0x1048.map(function() { return { done: 0 }; });
            var _0x1054 = 0;
            var _0x1055 = 0;
            var _0x1056 = 0;

            var _0x1057 = [];
            for (var _0x103d = 0; _0x103d < _0x103a; _0x103d++) _0x1057.push(new Float32Array(_0x103b));

            var _0x1058 = { nb: 0, na: 0, speech: 0, frames: 0 };

            function _0x1059() {
                var _0x1072 = _0x1054;
                for (var _0x1043 = 0; _0x1043 < _0x1048.length; _0x1043++) _0x1072 += _0x1053[_0x1043].done;
                return _0x1072;
            }

            function _0x105a(_0x1010) {
                var _0x1072 = _0x1059();
                var _0x1073 = _0x1072 / _0x1052;
                var _0x1074 = 5 + _0x1073 * 87;
                _0x1044._0x10aa('processing', _0x1074, _0x1010, {
                    framesDone: _0x1072,
                    framesTotal: _0x1052,
                    activeTasks: _0x1056,
                    tasksDone: _0x1055,
                    tasksTotal: _0x1048.length + 1,
                    workers: _0x1040
                });
            }

            var _0x105b = function() {
                for (var _0x1043 = 0; _0x1043 < _0x1042.length; _0x1043++) _0x1042[_0x1043].worker.terminate();
                URL.revokeObjectURL(_0x1041);
            };

            return new Promise(function(_0x1060, _0x1061) {
                var _0x107d = null;
                var _0x107e = 0;
                var _0x107f = false;
                var _0x1080 = 0;
                var _0x107c = false;

                function _0x105c(_0x1063) {
                    _0x1063.worker.onmessage = function(_0x1062) {
                        var _0x1097 = _0x1062.data;
                        if (_0x1097.type === 'error') {
                            _0x1045 = _0x1097.message;
                            _0x105b();
                            _0x1044.emit('error', { message: _0x1097.message });
                            _0x1061(new Error(_0x1097.message));
                            return;
                        }
                        if (_0x1097.type === 'analyzeProgress') {
                            _0x1054 = _0x1097.framesDone;
                            _0x105a('Analyzing noise floor with minimum statistics');
                            return;
                        }
                        if (_0x1097.type === 'analyzeDone') {
                            _0x107d = _0x1097.n0;
                            _0x107e = _0x1097.evMin0;
                            _0x1054 = _0x1097.framesTotal;
                            _0x107f = true;
                            _0x1063.busy = false;
                            _0x1056--;
                            _0x105d();
                            return;
                        }
                        if (_0x1097.type === 'chunkProgress') {
                            _0x1053[_0x1097.id].done = _0x1097.framesDone;
                            _0x105a('Spectral gating chunk ' + (_0x1097.id + 1) + ' of ' + _0x1048.length);
                            return;
                        }
                        if (_0x1097.type === 'chunkDone') {
                            var _0x1065 = _0x1048[_0x1097.id];
                            var _0x1067 = _0x1057[_0x1065.c];
                            for (var _0x1043 = 0; _0x1043 < _0x1097.seg.length; _0x1043++) {
                                _0x1067[_0x1097.offset + _0x1043] += _0x1097.seg[_0x1043];
                            }
                            _0x1058.nb += _0x1097.nb;
                            _0x1058.na += _0x1097.na;
                            _0x1058.speech += _0x1097.speechFrames;
                            _0x1058.frames += _0x1097.framesDone;
                            _0x1053[_0x1097.id].done = _0x1065.framesTotal;
                            _0x1055++;
                            _0x1056--;
                            _0x1063.busy = false;
                            if (_0x1055 === _0x1048.length) {
                                _0x105e();
                            } else {
                                _0x105d();
                            }
                            return;
                        }
                    };
                    _0x1063.worker.onerror = function(_0x1082) {
                        _0x1045 = _0x1082.message;
                        _0x105b();
                        _0x1044.emit('error', { message: _0x1082.message });
                        _0x1061(new Error(_0x1082.message));
                    };
                }

                function _0x105d() {
                    if (_0x1045) return;
                    if (!_0x107f) {
                        if (!_0x107d && _0x1056 === 0 && !_0x107c) {
                            _0x107c = true;
                            var _0x1063 = _0x1042[0];
                            _0x1063.busy = true;
                            _0x1056 = 1;
                            _0x105c(_0x1063);
                            var _0x1081 = _0x103c[0].slice();
                            _0x1063.worker.postMessage({ type: 'analyze', data: _0x1081, sampleRate: _0x1039, id: -1 }, [_0x1081.buffer]);
                        }
                        return;
                    }
                    for (var _0x1043 = 0; _0x1043 < _0x1042.length; _0x1043++) {
                        var _0x1063 = _0x1042[_0x1043];
                        if (_0x1063.busy) continue;
                        if (_0x1080 >= _0x1048.length) continue;
                        var _0x1064 = _0x1080;
                        _0x1080++;
                        var _0x1065 = _0x1048[_0x1064];
                        _0x1063.busy = true;
                        _0x1056++;
                        if (!_0x1063.bound) { _0x105c(_0x1063); _0x1063.bound = true; }
                        var _0x1066 = _0x103c[_0x1065.c].slice(_0x1065.g0, _0x1065.g0 + _0x1065.inputLen);
                        _0x1063.worker.postMessage({
                            type: 'chunk',
                            input: _0x1066,
                            cfg: {
                                sampleRate: _0x1039,
                                g0: _0x1065.g0,
                                A: _0x1065.A,
                                B: _0x1065.B,
                                ownedStart: _0x1065.ownedStart,
                                ownedEnd: _0x1065.ownedEnd,
                                framesTotal: _0x1065.framesTotal
                            },
                            n0: _0x107d,
                            evMin0: _0x107e,
                            id: _0x1064
                        }, [_0x1066.buffer]);
                        _0x105a('Dispatched chunk ' + (_0x1064 + 1) + ' of ' + _0x1048.length + ' to worker ' + (_0x1043 + 1));
                    }
                }

                function _0x105f(_0x1075) {
                    var _0x1076 = 0;
                    var _0x1077 = Math.max(0, _0x1075 - _0x103e + 1);
                    var _0x1078 = Math.min(_0x1075, _0x103b - _0x103e);
                    var _0x1079 = Math.ceil(_0x1077 / _0x103f) * _0x103f;
                    for (; _0x1079 <= _0x1078; _0x1079 += _0x103f) {
                        var _0x107a = _0x1075 - _0x1079;
                        var _0x107b = 0.5 * (1 - Math.cos(2 * Math.PI * _0x107a / _0x103e));
                        _0x1076 += _0x107b * _0x107b;
                    }
                    return _0x1076;
                }

                function _0x105e() {
                    _0x1044._0x10aa('finalizing', 94, 'Normalizing overlap-add reconstruction');
                    var _0x1068 = [];
                    for (var _0x103d = 0; _0x103d < _0x103a; _0x103d++) {
                        var _0x1067 = _0x1057[_0x103d];
                        for (var _0x1043 = 0; _0x1043 < _0x103b; _0x1043++) {
                            var _0x1098 = (_0x1043 < _0x103e || _0x1043 >= _0x103b - _0x103e) ? _0x105f(_0x1043) : 1.5;
                            _0x1067[_0x1043] = _0x1098 > 1e-6 ? _0x1067[_0x1043] / _0x1098 : 0;
                        }
                        _0x1068.push(_0x1044._0x10ae(_0x1067, _0x1044._0x10ad(2200, _0x1039, 0.9, 2.0)));
                    }
                    var _0x1069 = 0;
                    for (var _0x103d = 0; _0x103d < _0x103a; _0x103d++) {
                        for (var _0x1043 = 0; _0x1043 < _0x103b; _0x1043++) {
                            var _0x106a = Math.abs(_0x1068[_0x103d][_0x1043]);
                            if (_0x106a > _0x1069) _0x1069 = _0x106a;
                        }
                    }
                    if (_0x1069 > 0.001) {
                        var _0x106b = 0.94 / _0x1069;
                        for (var _0x103d = 0; _0x103d < _0x103a; _0x103d++) {
                            for (var _0x1043 = 0; _0x1043 < _0x103b; _0x1043++) _0x1068[_0x103d][_0x1043] *= _0x106b;
                        }
                    }

                    _0x1044._0x10aa('finalizing', 97, 'Encoding WAV output');
                    var _0x106c = new AudioBuffer({
                        numberOfChannels: _0x103a,
                        length: _0x103b,
                        sampleRate: _0x1039
                    });
                    for (var _0x103d = 0; _0x103d < _0x103a; _0x103d++) _0x106c.getChannelData(_0x103d).set(_0x1068[_0x103d]);
                    var _0x106d = _0x1005(_0x106c);

                    var _0x106e = _0x1058.nb > 0 ? Math.max(0, (1 - Math.sqrt(_0x1058.na / _0x1058.nb)) * 100) : 0;
                    var _0x106f = _0x1058.frames > 0 ? (_0x1058.speech / _0x1058.frames) * 100 : 0;
                    var _0x1070 = performance.now() - _0x1033;

                    var _0x1071 = {
                        originalName: _0x1034,
                        outputName: _0x1036,
                        inputSize: _0x1032.size,
                        outputSize: _0x106d.size,
                        noiseReducedPercent: _0x106e,
                        speechActivityPercent: _0x106f,
                        durationSeconds: _0x103b / _0x1039,
                        sampleRate: _0x1039,
                        channels: _0x103a,
                        processingTimeMs: _0x1070,
                        workersUsed: _0x1040,
                        tasksTotal: _0x1048.length + 1
                    };

                    _0x105b();
                    _0x1044._0x10aa('complete', 100, 'Processing complete', _0x1071);
                    _0x1044.emit('info', _0x1071);
                    _0x1044.emit('complete', { audioBuffer: _0x106c, wavBlob: _0x106d, info: _0x1071 });
                    _0x1060({ audioBuffer: _0x106c, wavBlob: _0x106d, info: _0x1071 });
                }

                _0x105d();
            });
        }
    }

    return _0x1004;
}));
