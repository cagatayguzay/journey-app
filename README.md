# Obilet Otobüs Bileti Arama Uygulaması

## Proje Özeti

Bu proje, otobüs seferlerini araması ve incelemesi için bir **Tek Sayfa Uygulaması (SPA)** dir. Obilet otobüs rezervasyon platformu API'si ile entegre çalışarak, kullanıcılara kalkış ve varış noktalarına göre otobüs biletlerini bulmak için sezgisel bir arayüz sağlar.

## Özellikler

- **Otobüs Sefer Araması**: Kalkış ve varış noktasına göre mevcut rota arayışı
- **Konum Otomatik Tamamlama**: Kalkış ve varış şehirlerini seçmek için dinamik arama işlevi
- **Tarih Seçimi**: Seyahat tarihini hızlı seçim düğmeleriyle seçin (Bugün, Yarın)
- **Konumları Değiştir**: Kalkış ve varış noktaları arasında hızlı geçiş
- **Tarayıcı Takibi**: Oturum yönetimi için tarayıcı bilgisinin otomatik olarak algılanması ve kaydedilmesi
- **Yerel Depolama**: Kullanıcı oturumlarını ve son seçimleri kaydeder
- **Güvenli Backend**: API kimlik doğrulamasını güvenli bir şekilde işlemek için proxy sunucu

## Teknoloji Yığını

### Frontend
- **HTML5** - Anlamsal işaretleme
- **CSS3** - Duyarlı tasarım
- **JavaScript (ES6+)** - Temel işlevsellik
- **jQuery 3.6.0** - DOM manipülasyonu ve AJAX istekleri

### Backend
- **Node.js** - Sunucu çalışma zamanı
- **Express.js 5.2.1** - Web çerçevesi
- **Axios 1.13.2** - HTTP istemcisi
- **CORS 2.8.5** - Çıkış Arası Kaynak Paylaşımı ara yazılımı

## Proje Yapısı

```
obilet-spa/
├── index.html          # Ana sayfa
├── journeys.html       # Sefer listesi görüntüleme sayfası
├── main.js            # Frontend mantığı ve API entegrasyonu
├── journeys.js        # Sefere özel işlevsellik
├── style.css          # Stil dosyası
├── package.json       # Proje bağımlılıkları
└── backend/
    └── server.js      # Express sunucu (API proxy)
```

## Başlarken

### Ön Koşullar
- Node.js (v14 veya daha üstü)
- npm (Node.js ile birlikte gelir)

### Kurulum

1. **Projeyi klonlayın veya indirin**
   ```bash
   cd obilet-spa
   ```

2. **Bağımlılıkları yükleyin**
   ```bash
   npm install
   ```

### Uygulamayı Çalıştırma

1. **Backend sunucusunu başlatın**
   ```bash
   cd backend
   node server.js
   ```
   Sunucu `http://localhost:3001` adresinde çalışacaktır

2. **Frontend'i açın**
   - `index.html` dosyasını web tarayıcısında açın
   - Veya yerel bir web sunucusu aracılığıyla sunun

## API Entegrasyonu

### Backend Rotaları

Backend, Obilet API'sı için proxy görevi görerek kimlik doğrulamayı güvenli bir şekilde yönetir:

- **POST `/api/getsession`** - Yeni bir kullanıcı oturumu başlatır
  - Tarayıcı bilgisini yakalar
  - Oturum ve cihaz kimliklerini döndürür

- **POST `/api/location/getbuslocations`** - Mevcut otobüs lokasyonlarını alır
  - Arama sorgularını destekler
  - Filtrelenmiş konum verilerini döndürür

- **POST `/api/journey/getbusjourneys`** - Mevcut otobüs seferlerini getirir
  - Kalkış, varış ve tarihe göre filtreler
  - Sefer detaylarını ve fiyatlandırmasını döndürür

## Ana Özellikler Açıklaması

### Tarayıcı Algılaması
Uygulama, kullanıcının tarayıcısını (Chrome, Safari, Firefox, Edge, IE) ve sürümünü otomatik olarak algılar ve bu bilgileri oturum için kaydeder.

### Oturum Yönetimi
- Her kullanıcı benzersiz bir oturum kimliği ve cihaz kimliği alır
- Oturum verileri tarayıcının localStorage'da saklanır
- Kimlik doğrulama başlıkları backend'de güvenli bir şekilde işlenir

### Konum Araması
- Kullanıcılar yazarken gerçek zamanlı otomatik tamamlama
- Konum adları için Türkçe yerel ayarları destekler
- Hızlı erişim için son seçimler önbelleğe alınır
