# Figürika AI Tasarım

Node.js 22+ kullan. Sunucu ortamında MESHY_API_KEY ve en az 12 karakterlik FIGURIKA_STUDIO_CODE tanımla. Anahtarı kaynak dosyaya yazma.

Sunucuyu `node server.mjs` ile başlat. Varsayılan adres http://127.0.0.1:4173/#/tasarla. PORT ve FIGURIKA_HOST barındırma ortamına göre ayarlanabilir.

İlk deneme erişim koduyla açılır. FIGURIKA_DAILY_LIMIT varsayılan olarak 5 istektir ve kota İstanbul saatine göre hesaplanır. Her iletim denemesi, sonucu belirsiz olsa da, yerel kotadan düşer. Tek sunucu sürecinde kullan. Yeniden başlatmalar arasında kotanın korunması için FIGURIKA_QUOTA_FILE değişkenini kalıcı ve özel bir dizindeki dosya yoluna ayarla. Model oturumları bellekte tutulur. GLB ve STL bağlantıları Meshy tarafından süreli verilir.

AI Tasarım, Meshy API v2 üzerinden dokusuz model üretir. Baskı talep özeti müşterinin cihazına indirilir. Açık müşteri erişimi için kullanıcı hesabı ve kullanıcı bazlı kredi kotası bağlanmalıdır.
