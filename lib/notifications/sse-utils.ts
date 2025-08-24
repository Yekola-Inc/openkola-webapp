// Map pour stocker les connexions SSE actives
const connections = new Map<string, ReadableStreamDefaultController>();

// Fonction utilitaire pour envoyer une notification à un utilisateur spécifique
export function sendNotificationToUser(userId: string, notification: any) {
  const connection = connections.get(userId);
  
  if (connection) {
    try {
      connection.enqueue(`data: ${JSON.stringify({
        type: 'notification',
        notification
      })}\n\n`);
      
      console.log(`📨 Notification envoyée à l'utilisateur ${userId}:`, notification.title);
      return true;
    } catch (error) {
      console.error(`Erreur envoi notification SSE à ${userId}:`, error);
      connections.delete(userId);
      return false;
    }
  }
  
  return false;
}

// Fonction pour diffuser une notification à tous les utilisateurs connectés
export function broadcastNotification(notification: any) {
  let sentCount = 0;
  
  connections.forEach((connection, userId) => {
    try {
      connection.enqueue(`data: ${JSON.stringify({
        type: 'notification',
        notification
      })}\n\n`);
      sentCount++;
    } catch (error) {
      console.error(`Erreur broadcast notification à ${userId}:`, error);
      connections.delete(userId);
    }
  });
  
  console.log(`📢 Notification diffusée à ${sentCount} utilisateurs connectés`);
  return sentCount;
}

// Fonction pour envoyer le count des notifications non lues
export function sendUnreadCountUpdate(userId: string, count: number) {
  const connection = connections.get(userId);
  
  if (connection) {
    try {
      connection.enqueue(`data: ${JSON.stringify({
        type: 'unread_count',
        count
      })}\n\n`);
      
      console.log(`🔢 Compteur non lu mis à jour pour ${userId}: ${count}`);
      return true;
    } catch (error) {
      console.error(`Erreur envoi compteur SSE à ${userId}:`, error);
      connections.delete(userId);
      return false;
    }
  }
  
  return false;
}

// Fonction pour obtenir le nombre de connexions actives
export function getActiveConnections() {
  return connections.size;
}

// Fonction pour obtenir les utilisateurs connectés
export function getConnectedUsers() {
  return Array.from(connections.keys());
}

// Fonction pour ajouter une connexion
export function addConnection(userId: string, controller: ReadableStreamDefaultController) {
  connections.set(userId, controller);
}

// Fonction pour supprimer une connexion
export function removeConnection(userId: string) {
  connections.delete(userId);
}

// Fonction pour obtenir une connexion
export function getConnection(userId: string) {
  return connections.get(userId);
}