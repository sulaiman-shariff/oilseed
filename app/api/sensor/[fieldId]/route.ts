import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  context: { params: Promise<{ fieldId: string }> }
) {
  const { fieldId } = await context.params;

  // Create a ReadableStream for SSE
  const stream = new ReadableStream({
    start(controller) {
      let eventCount = 0;
      const maxEvents = 500;

      const interval = setInterval(() => {
        eventCount++;

        // Generate mock sensor readings
        const timestamp = Date.now();
        
        // Soil moisture: sine wave + noise (10-30%)
        const moistureBase = 20 + 8 * Math.sin(eventCount / 20);
        const moistureNoise = (Math.random() - 0.5) * 3;
        const moisture = Math.max(10, Math.min(30, moistureBase + moistureNoise));

        // Temperature: diurnal pattern (20-35°C)
        const tempBase = 27.5 + 7.5 * Math.sin(eventCount / 30);
        const tempNoise = (Math.random() - 0.5) * 1.5;
        const temp = Math.max(20, Math.min(35, tempBase + tempNoise));

        const payload = {
          ts: timestamp,
          fieldId,
          moisture: Number(moisture.toFixed(2)),
          temp: Number(temp.toFixed(2)),
          eventCount
        };

        // Send SSE event
        const data = `data: ${JSON.stringify(payload)}\n\n`;
        controller.enqueue(new TextEncoder().encode(data));

        // Stop after max events
        if (eventCount >= maxEvents) {
          clearInterval(interval);
          controller.close();
        }
      }, 2000); // Every 2 seconds

      // Clean up on client disconnect
      request.signal.addEventListener('abort', () => {
        clearInterval(interval);
        controller.close();
      });
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    }
  });
}

