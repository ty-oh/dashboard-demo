import express from 'express';
import http from 'http';
import { WebSocketServer } from 'ws';

// server.js
const PORT = 4000;
const INTERVAL_MS = 5000; // 5초 주기

const app = express();
app.get('/', (_, res) => res.send('Stream server running (5s interval)'));
const server = http.createServer(app);

// HTTP 서버에 WS 붙이기 (단일 포트)
const wss = new WebSocketServer({ server });

function mapPathToType(url = '') {
    const p = new URL(url, 'http://localhost').pathname.replace(/^\//, '');
    const known = new Set([
        'line', 'area', 'bar', 'hbar', 'stackedBar', 'mixed', 'scatter', 'bubble',
        'pie', 'doughnut', 'polarArea', 'radar',
        'datagrid', // ✅ 추가
    ]);
    return known.has(p) ? p : null;
}

wss.on('connection', (ws, req) => {
    const chartType = mapPathToType(req.url);
    console.log(`WS connected: ${chartType} (${req.url})`);

    const tick = () => {
        const now = Date.now();

        // 헬퍼: 안전 송신
        const send = (obj) => {
            if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(obj));
        };

        switch (chartType) {
            case 'datagrid': {
                // 대부분 upsert, 가끔 delete 예시
                if (Math.random() < 0.8) {
                    // upsert: 1~3개 랜덤 행 업데이트
                    const rows = Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => {
                        const id = 1 + Math.floor(Math.random() * 40); // id 1~40 범위
                        return {
                            id,
                            name: `Row ${id}`,
                            value: Math.floor(Math.random() * 100),
                            updatedAt: Date.now(),
                        };
                    });
                    send({ op: 'upsert', rows });
                } else {
                    // delete: 1개 또는 여러개 제거
                    const ids = [1 + Math.floor(Math.random() * 40)];
                    send({ op: 'delete', ids });
                }
                break;
            }

            // ===== 시계열: 시리즈별 단일 포인트 =====
            case 'line':
            case 'area': {
                send({ series: 0, x: now, y: Math.random() * 100 });
                send({ series: 1, x: now, y: Math.random() * 100 });
                break;
            }

            case 'bar': {
                send({ series: 0, x: now, y: Math.floor(Math.random() * 100) });
                send({ series: 1, x: now, y: Math.floor(Math.random() * 100) });
                break;
            }

            case 'hbar': {
                const payload = {
                    categories: ['A', 'B', 'C', 'D'],
                    values: Array.from({ length: 4 }, () => Math.floor(Math.random() * 100)),
                    ts: now,
                };
                send(payload);
                break;
            }

            case 'stackedBar': {
                // 3개 스택 시리즈
                send({ series: 0, x: now, y: Math.floor(Math.random() * 60 + 10) });
                send({ series: 1, x: now, y: Math.floor(Math.random() * 60 + 10) });
                send({ series: 2, x: now, y: Math.floor(Math.random() * 60 + 10) });
                break;
            }

            case 'mixed': {
                // 시리즈 0 = Bar, 시리즈 1 = Line
                send({ series: 0, x: now, y: Math.random() * 100 });
                send({ series: 1, x: now, y: Math.random() * 100 });
                break;
            }

            case 'scatter': {
                send({ series: 0, x: now, y: Math.random() * 100 });
                send({ series: 1, x: now, y: Math.random() * 100 });
                break;
            }

            case 'bubble': {
                send({ series: 0, x: now, y: Math.random() * 100, r: Math.random() * 20 + 5 });
                send({ series: 1, x: now, y: Math.random() * 100, r: Math.random() * 20 + 5 });
                break;
            }

            // ===== 비-시계열: 세트 전체 =====
            case 'pie':
            case 'doughnut':
            case 'polarArea': {
                const vals = Array.from({ length: 5 }, () => Math.floor(Math.random() * 20 + 5));
                send({ categories: ['A', 'B', 'C', 'D', 'E'], values: vals, ts: now });
                break;
            }

            case 'radar': {
                send({
                    categories: ['A', 'B', 'C', 'D', 'E'],
                    values: Array.from({ length: 5 }, () => Math.floor(Math.random() * 100)),
                    ts: now,
                });
                break;
            }

            default: {
                // fallback: line처럼
                send({ series: 0, x: now, y: Math.random() * 100 });
            }
        }
    };

    const timer = setInterval(tick, INTERVAL_MS);
    ws.on('close', () => clearInterval(timer));
});

server.listen(PORT, () => {
    console.log(`HTTP+WS on http://localhost:${PORT} (every ${INTERVAL_MS}ms)`);
});

// 종료 시 정리
process.on('SIGINT', () => {
    console.log('Shutting down...');
    server.close(() => process.exit(0));
});
