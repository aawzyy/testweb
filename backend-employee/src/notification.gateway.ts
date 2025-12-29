import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*', // Izinkan semua frontend (React) untuk connect
  },
})
export class NotificationGateway {
  @WebSocketServer()
  server: Server;

  // Fungsi ini dipanggil untuk kirim notifikasi ke browser
  sendNotification(message: string) {
    // Kirim event bernama 'admin_alert' dengan payload pesan
    this.server.emit('admin_alert', { message });
    console.log(`🔔 Notifikasi dikirim ke Admin: ${message}`);
  }
}
