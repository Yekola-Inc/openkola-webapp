import { NextRequest } from 'next/server';
import { verifyAuth } from '@/lib/auth/auth-utils';
import { addConnection, removeConnection } from '@/lib/notifications/sse-utils';

export async function GET(request: NextRequest) {
  try {
    // Vérifier l'authentification
    const authResult = await verifyAuth(request);
    if (!authResult.success || !authResult.userId) {
      return new Response('Unauthorized', { status: 401 });
    }

    const userId = authResult.userId;

    // Configuration des headers pour SSE
    const headers = {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'X-Accel-Buffering': 'no', // Pour Nginx
    };

    // Créer un stream pour SSE
    const stream = new ReadableStream({
      start(controller) {
        // Stocker la connexion pour cet utilisateur
        addConnection(userId, controller);

        // Envoyer un message de connexion initial
        controller.enqueue(`data: ${JSON.stringify({
          type: 'connection',
          message: 'Connexion établie'
        })}\n\n`);

        console.log(`📡 Nouvelle connexion SSE pour l'utilisateur ${userId}`);

        // Heartbeat pour maintenir la connexion
        const heartbeat = setInterval(() => {
          try {
            controller.enqueue(`data: ${JSON.stringify({
              type: 'heartbeat',
              timestamp: new Date().toISOString()
            })}\n\n`);
          } catch (error) {
            clearInterval(heartbeat);
            removeConnection(userId);
          }
        }, 30000); // Heartbeat toutes les 30 secondes

        // Nettoyer la connexion quand elle se ferme
        request.signal.addEventListener('abort', () => {
          console.log(`🔌 Connexion SSE fermée pour l'utilisateur ${userId}`);
          clearInterval(heartbeat);
          removeConnection(userId);
          controller.close();
        });
      },

      cancel() {
        removeConnection(userId);
        console.log(`❌ Connexion SSE annulée pour l'utilisateur ${userId}`);
      }
    });

    return new Response(stream, { headers });

  } catch (error) {
    console.error('Erreur configuration SSE:', error);
    return new Response('Internal Server Error', { status: 500 });
  }
}

