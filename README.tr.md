<div align="center">

# 📘 WortSchatz

**Aralıklı tekrar, yapay zekâ desteği ve üç dilli arayüzü olan, kendi sunucunuzda çalışan Almanca kelime uygulaması.**

Kelimeleriniz sizin, veritabanınız sizin, API anahtarlarınız sizin. Hiçbir şey kimseyle paylaşılmaz.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com)

[English](README.md) · **Türkçe** · [Azərbaycanca](README.az.md) · [Deutsch](README.de.md)

</div>

---

## Bu nedir?

WortSchatz kişisel bir Almanca kelime uygulamasıdır. Kelimeleri siz eklersiniz, uygulama onları
ne zaman tekrar etmeniz gerektiğine karar verir ve farklı yöntemlerle pratik yaptırır. İsterseniz
kendi yapay zekâ anahtarınızı bağlayarak yeni kelimeleri otomatik doldurabilir, kendi
kelimelerinizden kısa hikâyeler ürettirebilir, çeviri alıştırmaları yapabilir ve bir Almanca
asistanla sohbet edebilirsiniz.

Bu bir SaaS **değildir**. Merkezî sunucu, ortak hesap sistemi veya veri toplama yoktur. Kendi
Supabase projenizi açar, tek bir SQL dosyasını çalıştırırsınız ve uygulama tamamen sizindir. Her
kullanıcının verisi veritabanı seviyesinde Row Level Security ile ayrılır.

> [!NOTE]
> Kayıt olma özelliği bilerek kapalıdır. Hesapları Supabase panelinden siz oluşturursunuz —
> bkz. [Hesaplar ve kullanıcı yönetimi](#-hesaplar-ve-kullanıcı-yönetimi). Kişisel veya küçük
> grup kullanımı için en güvenli kurulum budur.

---

## 📑 İçindekiler

- [Özellikler](#-özellikler)
- [Ekran görüntüleri](#-ekran-görüntüleri)
- [Teknolojiler](#-teknolojiler)
- [Kurulum](#-kurulum)
- [Hesaplar ve kullanıcı yönetimi](#-hesaplar-ve-kullanıcı-yönetimi)
- [Yapay zekâ — kendi anahtarınızla](#-yapay-zekâ--kendi-anahtarınızla)
- [Yayına alma](#-yayına-alma)
- [Ücretsiz plan limitleri](#-ücretsiz-plan-limitleri-ve-içinde-kalma-yolları)
- [Güvenlik notları](#-güvenlik-notları)
- [Bilinen davranış](#-bilinen-davranış)
- [Çok dilli arayüz](#-çok-dilli-arayüz)
- [Proje yapısı](#-proje-yapısı)
- [Yol haritası](#-yol-haritası)
- [Lisans](#-lisans)

---

## ✨ Özellikler

Uygulama **yedi ekran** ve her yerden ulaşılabilen bir **asistandan** oluşur. Bu bölüm her
birinin ne işe yaradığını anlatır.

### 🔁 Tekrar — asıl döngü

Her gün açtığınız ekran. Yalnızca gerçekten vakti gelmiş kelimeleri, teker teker gösterir.

Karta dokununca döner. Ön yüzde Almanca kelime, artikeli renkle ayrılmış hâlde (`der` mavi,
`die` kırmızı, `das` yeşil); arka yüzde anlamı, gramer notu (çoğul, Partizip II, hangi hâli
istediği) ve örnek cümle. Hoparlör düğmesi kelimeyi Almanca seslendirir.

Sonra kendinizi dört seviyede değerlendirirsiniz — **Zor · Düşündürdü · Bildim · Çok kolay** —
ve program kelimenin ne zaman geri geleceğine karar verir. Bu klasik SM-2 aralıklı tekrar
algoritmasıdır: her kelimenin kendi aralığı ve kolaylık katsayısı vardır, doğru cevaplar onu
ileri iter, hatalar geri çeker. Aralıklar kademeli büyür ve 60 günde durur; böylece hiçbir
kelime rotasyondan tamamen kaybolmaz.

İki ek imkân: ön yüzde **Almanca kelimenin mi yoksa anlamının mı** görüneceğini belirleyen bir
düğme (iki yönde de hatırlamayı çalışmak için) ve bugünkü destede kalanları listeleyen bir panel
— oradaki bir kelimeye dokunarak onu sıranın başına alabilirsiniz.

### 📋 Kelime listesi — sözlüğünüz

Şimdiye kadar eklediğiniz her şey tek yerde. Masaüstünde tablo, mobilde kart düzeni; ikisi de
artikeli, kelimeyi, anlamı, etiketleri, öğrenme yüzdesini ve sonraki tekrar tarihini gösterir.

- **Yazım hatasını affeden arama.** Hataları tolere eder; umlautları (`ö` ↔ `oe`), `ß` ve
  Türkçe/Azerbaycanca harfleri normalleştirir. Böylece `pencere`, `Pençere` ve `fenster` aynı
  satırı bulur. Tam eşleşme yoksa bunu söyler ve boş sayfa yerine en yakın sonuçları gösterir.
- Artikel, kategori ve ilerlemeye göre **filtreler ve sıralama** — en yeni, en eski, A→Z, en az
  öğrenilen, en çok hatalı.
- **Her alanı satır içinde düzenleme**, gerekirse ham SRS değerlerini (aralık ve sonraki tekrar
  tarihi) elle değiştirerek kelimeyi yeniden planlama.
- **Tek tıklık işlemler:** kelimeyi tam öğrenildi olarak işaretleme veya silme (onay adımıyla).
- **Uzun örnek cümleler**, taşıyabileceğiniz ve kopyalayabileceğiniz küçük bir pencerede açılır.
- Listeyi **Excel veya PDF'e aktarma**: sütunları, kategoriyi, sayfa yönünü ve renk temasını siz
  seçersiniz. Hem belgenin içeriği hem dosya adı arayüz diline uyar.
- 20 / 50 / 100 satırlık **sayfalama**, tercihiniz hatırlanır.

### ➕ Kelime ekleme — tek tek ya da yapay zekâ ile

Kısa, üç adımlı bir form: Almanca kelime, sonra anlamı ve artikeli, sonra isteğe bağlı
ayrıntılar (örnek cümle, gramer notu, kategori etiketleri).

Yapay zekâ anahtarınız varsa **AI ile doldur** düğmesi sadece kelimeden yola çıkarak hepsini
tamamlar: artikel, önem sırasına dizilmiş anlamlar, örnek cümle ve derli toplu bir gramer notu.
Anlamın hangi dilde yazılacağını arayüz dilinden bağımsız olarak siz seçersiniz. Siz gözden
geçirmeden hiçbir şey kaydedilmez.

Form ayrıca **kelime listenizde zaten varsa uyarır** ve mevcut kaydı gösterir; böylece farkında
olmadan kopya oluşturmazsınız.

### 🎮 Pratik — beş farklı çalışma yolu

Tekrar programından ayrı bir oyun alanı; SRS planını bozmadan fazladan tekrar yapmak
istediğinizde kullanılır.

| Mod | Ne yaparsınız |
|-----|---------------|
| **Klasik karışık** | Artikeli tahmin etmekle Almancasını yazmak dönüşümlü gelir. |
| **Zamana karşı** | 60 saniyede olabildiğince çok artikeli doğru bilmeye çalışırsınız. |
| **Çoktan seçmeli** | Dört şıktan doğru anlamı seçersiniz. |
| **Eşleştirme** | Almanca kelimeleri anlamlarıyla beşerli gruplar hâlinde bağlarsınız. |
| **Yapay zekâ** | Verilen cümleleri Almancaya çevirir, değerlendirtirsiniz. |

Her turdan önce **kaç** kelime ve **hangileri** seçilir: tamamen rastgele, en az ilerlenen, en
çok hatalı, hiç çalışılmamış veya en uzun süredir tekrar edilmeyen. Puan toplarsınız, üst üste
doğru cevaplarla seri yaparsınız ve sonunda bir sonuç ekranı görürsünüz; en iyi puanınız ve en
uzun seriniz her mod için ayrı saklanır.

**Yapay zekâ modu** en kapsamlısıdır. Seçtiğiniz seviyeye göre kendi kelimelerinizin etrafında
örnek cümleler yazar, cümleyi kendi dilinizde gösterir (üzerine gelince kelime kelime karşılığı
çıkar) ve Almanca çevirinizi değerlendirir. İki şey onu kullanışlı kılar:

- **Kademeli ipuçları.** Modelin kendi ipuçlarının ötesinde, uygulama cümleden ücretsiz ipuçları
  türetir: kaç kelime olduğu, sonra baş harf maskesi (`D·· F······ i·· o·····`), sonra ilk
  kelimeler.
- **Anında kendi kendine kontrol.** Cevabınızı hedefle kelime kelime karşılaştırır, modele hiç
  başvurmadan — doğru, yalnızca büyük-küçük harf farkı, eksik veya fazla; her biri renkli.
  Anında sonuç verir ve API kotanızdan hiçbir şey harcamaz.

### 📈 İlerleme — günlük panonuz

"Bugün neredeyim" ekranı. En üstte bir panel kaç kelimenin vaktinin geldiğini söyler ve sizi
doğrudan tekrara götürür; gün bittiyse tebrik eder. Yanında bir halka, kelime dağarcığınızın ne
kadarının öğrenildiğini gösterir.

Altında: **çalışma seriniz**, bugünkü etkinliğiniz ve bekleyen kelime sayısı; ardından
kelimelerinizi toplam / öğrenildi / öğreniliyor / yeni diye ayıran dört kart.

Bu ekranda ayrıca **günün hikâyesi** vardır — *kendi* kelimelerinizi kullanarak kısa bir Almanca
metin yazan isteğe bağlı bir yapay zekâ özelliği. Seviyeyi (A1–C1), 14 türden birini (günlük
hayat, diyalog, komik, gizem, macera, haber, mektup, günlük yazısı, röportaj, tarif, masal,
bilim kurgu, inceleme, nasıl yapılır), uzunluğu ve hangi kelimelerden seçileceğini siz
belirlersiniz. Hikâye sesli okunabilir, seçtiğiniz dile çevrilebilir ve zor kelimeleri için
küçük bir sözlükle gelebilir.

En altta en çok kullandığınız kategoriler ve en çok yanıldığınız kelimeler.

### 📊 İstatistikler — ayrıntılı görünüm

Sayıların yaşadığı yer; yedi panel hâlinde:

- Özet: toplam kelime, kaçı öğrenildi, çalışma serisi, bugünkü etkinlik.
- **Öğrenme durumu** — öğrenildi / öğreniliyor / yeni dağılımı.
- **Artikel dağılımı** — kelimelerinizin `der`, `die`, `das` arasındaki dağılımı.
- **7 günlük tahmin** — önümüzdeki her günün kaç tekrar getireceği; böylece yığılma sizi
  hazırlıksız yakalamaz.
- **Kategori hakimiyeti** — her kategori için bir ilerleme çubuğu.
- **30 günlük etkinlik** — son bir aydaki tekrarlar ve pratik soruları.
- **Kişisel rekorlar** — her pratik modu için en iyi puan ve en uzun seri; Çaylak / Usta /
  Efsane rozetleriyle.

En altta **tek bir kelimenin karnesi** vardır: aratırsınız ve o kelimeyle kaç kez
karşılaştığınızı, kaç kez yanıldığınızı, öğrenme yüzdesini ve zorlandıkça yükselip doğru
bildikçe düşen bir zorlanma indeksini görürsünüz.

### ⚙️ Ayarlar

İki sekme.

**API anahtarları** — her servis (Groq, Gemini, ElevenLabs) için bir alan; varsayılan olarak
maskeli, göster/gizle düğmeli, anahtarın tanımlı olup olmadığını söyleyen bir rozet ve anahtarı
nereden alacağınıza dair doğrudan bağlantı. ElevenLabs alanında bir **test düğmesi** vardır;
örnek bir cümleyi seslendirerek anahtarı oracıkta doğrulayabilirsiniz.

**Yapay zeka** — her yapay zekâ işine ayrı ayrı sağlayıcı *ve* model atarsınız: kelime ekleme,
günün hikâyesi, yapay zekâ pratiği ve sohbet asistanı. Her model kartı tahminî **güç** ve **hız**
gösterir ve mevcut en güçlü modeli işaretler; böylece zor gramer açıklamalarına güçlü, günlük
işlere hızlı model verebilirsiniz. Değişiklikler anında geçerli olur.

### 💬 Asistan — her ekranda

Köşedeki sohbet balonu, başka bir şey yaparken de açıktır. Kelime dağarcığınızı bildiği için
kendi kelimeleriniz hakkında soru sorabilirsiniz.

Hızlı işlem düğmeleri sık istekleri kapsar: kelime ekle, cümlemi düzelt, kelimeyi açıkla, gramer
sorusu, konuşma pratiği, zorlandığım kelimeler, beni sına, örnek cümleler. Dilerseniz serbestçe
de yazabilirsiniz.

Bir kelime eklemesini istediğinizde listenize doğrudan yazmaz — önce düzenleyip onaylayacağınız
bir kart doldurur. **Cevap dili kendi ayarıdır**, yani açıklamaları Türkçe okurken Almanca
örnekler Almanca kalır. Sağlayıcı ve modeli de sohbetten çıkmadan buradan değiştirebilirsiniz.

### Uygulamanın genelinde

- **Üç arayüz dili** — Türkçe, Azerbaycanca ve Almanca — üst çubuktan istediğiniz an
  değiştirilir, seçiminiz hatırlanır.
- **Anlık eşitleme.** Kelime listeniz bir kez yüklenir, bütün ekranlar aynı kopyayı paylaşır ve
  Supabase Realtime ile güncel tutulur. Sekme değiştirmek hiçbir şeyi yeniden indirmez; bir
  yerdeki düzenleme aynı anda her yerde görünür.
- **Telefonda çalışır.** Düzen küçük ekranlara uyarlanır: altta gezinme çubuğu, kart düzeninde
  listeler, tam ekran asistan ve parmak boyutunda cevap düğmeleri.
- **Seslendirme.** Anahtar varsa ElevenLabs ile Almanca telaffuz, yoksa otomatik olarak
  tarayıcının kendi Almanca sesi.
- **Verileriniz sizde kalır.** Her satır tek bir hesaba aittir ve veritabanının kendisi
  başkasınınkini döndürmeyi reddeder — bkz. [Güvenlik notları](#-güvenlik-notları).

---

## 📸 Ekran görüntüleri

<div align="center">

| Tekrar | Kelime listesi |
|:--:|:--:|
| <img src="docs/screenshots/review.png" width="400" alt="Tekrar kartları"> | <img src="docs/screenshots/list.png" width="400" alt="Kelime listesi"> |

| Pratik | İlerleme |
|:--:|:--:|
| <img src="docs/screenshots/practice.png" width="400" alt="Pratik modları"> | <img src="docs/screenshots/progress.png" width="400" alt="İlerleme sayfası"> |

</div>

---

## 🧱 Teknolojiler

| Katman | Seçim |
|--------|-------|
| Arayüz | React 18 + Vite, tasarım değişkenli sade CSS |
| Arka uç | Supabase (Postgres, Auth, Row Level Security, Realtime) |
| Grafikler | Recharts |
| Dışa aktarma | ExcelJS, jsPDF |
| Yapay zekâ | Google Gemini ve/veya Groq — kullanıcının kendi anahtarı, doğrudan tarayıcıdan |
| Ses | ElevenLabs (isteğe bağlı), Web Speech API yedeğiyle |

Yazacağınız, yayınlayacağınız veya yama geçeceğiniz bir sunucu yok. Güvenlik kurallarını
veritabanı uygular.

---

## 🚀 Kurulum

Bu rehber **hiçbir teknik bilgi olmadığını** varsayar. Her adımda tam olarak neye tıklayacağınız
ve ne yazacağınız anlatılır. Acele etmeyin — tamamı yaklaşık 15 dakika sürer.

İki kısım var:

1. **Veritabanınızı oluşturun** (1–3. adımlar) — bunu herkes yapmak zorunda.
2. **Uygulamayı çalıştırın** (4. adım) — *ya* internet üzerinden (hiçbir program kurmadan) *ya
   da* kendi bilgisayarınızda.

---

### 1. Adım · Ücretsiz Supabase projesi oluşturun

Supabase, kelimelerinizi saklayacak servistir. Ücretsiz plan yeter de artar.

1. **[supabase.com](https://supabase.com)** adresine gidin ve **Start your project** düğmesine
   basın. GitHub hesabınızla veya e-posta ile kayıt olun.
2. İçeri girdikten sonra yeşil **New project** düğmesine tıklayın.
3. Formu doldurun:
   - **Name** — istediğiniz bir ad, örneğin `wortschatz`.
   - **Database Password** — *Generate a password* deyip **çıkan şifreyi bir metin dosyasına
     kopyalayıp kaydedin**. Bir daha gösterilmez. (Bu uygulama için gerekmeyecek ama sonradan
     kaybetmek can sıkıcı olur.)
   - **Region** — yaşadığınız yere en yakın olanı seçin. Uygulama daha hızlı açılır.
4. **Create new project** deyip yaklaşık bir dakika bekleyin.

---

### 2. Adım · Tabloları oluşturun

Şu an veritabanınız bomboş. Bu adım uygulamanın ihtiyaç duyduğu her şeyi kurar ve tek bir
kopyala-yapıştır işlemidir.

1. Projenizin sol menüsünden **SQL Editor**'e tıklayın.
2. Üstteki **New query** düğmesine basın.
3. Şimdi bu depodaki
   **[`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql)** dosyasını açın.
   GitHub'da dosyaya tıklayın, sonra **Raw** düğmesine basın (ya da kopyalama simgesine), hepsini
   seçin (`Ctrl+A`, Mac'te `Cmd+A`) ve kopyalayın (`Ctrl+C` / `Cmd+C`).
4. Supabase'deki SQL Editor'e dönün, büyük boş kutunun içine tıklayıp yapıştırın
   (`Ctrl+V` / `Cmd+V`).
5. Sağ alttaki yeşil **Run** düğmesine basın (veya `Ctrl+Enter`).

**Success. No rows returned** yazısını görmelisiniz. Bu doğrudur — bu komut tablo oluşturur, veri
döndürmez.

> [!NOTE]
> Bu dosya üç tabloyu, her kullanıcının kelimelerini gizli tutan güvenlik kurallarını ve anlık
> güncelleme ayarlarını kurar. İki kez çalıştırmanın zararı yoktur.

---

### 3. Adım · İki bağlantı bilgisini kopyalayın

Uygulamanın, veritabanınızın *nerede* olduğunu ve onunla *nasıl* konuşacağını bilmesi gerekir.
Bunlar birazdan yapıştıracağınız iki metin parçasıdır.

1. Sol menünün en altındaki **dişli çark (Settings)** simgesine tıklayın.
2. **API Keys** bölümünü açın.
3. **API Keys** sekmesinde **Publishable key**'i bulun. `sb_publishable_…` ile başlar. Yanındaki
   kopyalama simgesine basıp geçici olarak bir metin dosyasına yapıştırın.
   - Sayfada henüz anahtar yoksa önce **Create new API keys**'e basın.
   - Projeniz eskiyse ve yalnızca **Legacy API Keys** görünüyorsa, o sekmeyi açıp **`anon`**
     anahtarını kopyalayın. `eyJ…` ile başlar. İkisi de çalışır.
4. Ayrıca **Project URL** gerekir. Panelin üstündeki **Connect** düğmesine basın; adres
   `https://abcdefghijklmnop.supabase.co` şeklindedir. Onu da kopyalayın.

> [!IMPORTANT]
> Aynı sayfada bir **Secret key** (`sb_secret_…`) veya **`service_role`** anahtarı göreceksiniz.
> **Bunları burada asla kullanmayın** ve kimseyle paylaşmayın. Veritabanınıza tam erişim verir ve
> bütün güvenlik kurallarını atlar. Bu uygulamaya yalnızca **publishable / anon** anahtarı
> konur — o zaten bir web sitesinde görünmek üzere tasarlanmıştır.

---

### 4. Adım · Uygulamayı çalıştırın

Şimdi iki yoldan birini seçin.

<details open>
<summary><b>A Yolu — Hiçbir şey kurmadan internete alın (yeni başlayanlar için önerilir)</b></summary>

<br>

Terminale, Node.js'e veya herhangi bir programa ihtiyacınız olmayacak. Her şey tarayıcıda olur.

**A1. Kodu kendi GitHub hesabınıza alın**

- Bunu GitHub'da okuyorsanız, sağ üstteki **Fork** düğmesine basıp onaylayın. Artık kendi
  kopyanız var.
- (Kodu ZIP olarak indirdiyseniz, aşağıdaki
  [Projeyi GitHub'a yükleme](#projeyi-githuba-yükleme) bölümüne bakın.)

**A2. Vercel'e bağlayın**

1. **[vercel.com](https://vercel.com)** adresine gidip GitHub hesabınızla kayıt olun.
2. **Add New…** → **Project** deyin.
3. Listede `WortSchatz` deponuzu bulup **Import**'a basın.
4. Vercel projeyi otomatik tanır. Derleme ayarlarını **değiştirmeyin**.

**A3. İki değerinizi yapıştırın**

Aynı ekranda **Environment Variables** bölümünü açın ve iki kayıt ekleyin:

| Name (ad) | Value (değer) |
|-----------|---------------|
| `VITE_SUPABASE_URL` | 3. adımda kopyaladığınız Project URL |
| `VITE_SUPABASE_ANON_KEY` | 3. adımda kopyaladığınız publishable / anon anahtarı |

Solda adı yazın, sağa değeri yapıştırın ve her biri için **Add**'e basın.

**A4. Yayına alın**

**Deploy**'a basın ve bir-iki dakika bekleyin. Vercel size
`https://wortschatz-adiniz.vercel.app` gibi bir adres verir. Açın — giriş ekranını görmelisiniz.

Şimdi hesabınızı oluşturmak için
[Hesaplar ve kullanıcı yönetimi](#-hesaplar-ve-kullanıcı-yönetimi) bölümüne geçin.

> [!TIP]
> İki değerden birini sonradan değiştirirseniz, etkili olması için **yeniden yayınlamanız**
> gerekir: Vercel → projeniz → **Deployments** → en üsttekinin ⋯ menüsü → **Redeploy**.

</details>

<details>
<summary><b>B Yolu — Kendi bilgisayarınızda çalıştırın</b></summary>

<br>

Geliştirme yapmak isterseniz veya yerelde çalıştırmayı tercih ederseniz bunu seçin.

**B1. Node.js kurun**

Node.js, projeyi çalıştıran araçtır.

1. **[nodejs.org](https://nodejs.org)** adresine gidin ve **LTS** yazan sürümü indirin.
2. İndirilen dosyayı açın ve kurulumda hep İleri/Devam diyerek varsayılan ayarlarla kurun.
3. Kurulum isterse bilgisayarı yeniden başlatın.

**B2. Projeyi indirin**

Projenin GitHub sayfasında yeşil **Code** düğmesi → **Download ZIP**. Sonra indirdiğiniz dosyaya
sağ tıklayıp **Tümünü ayıkla** (Windows) deyin veya çift tıklayın (Mac). Elinizde `WortSchatz`
gibi bir klasör olur.

Bu klasörü kolay bulacağınız bir yere, örneğin Masaüstüne taşıyın.

**B3. Terminali *o klasörün içinde* açın**

İnsanların en çok takıldığı yer burasıdır, o yüzden tam olarak anlatıyorum.

*Windows'ta:*
1. Proje klasörünü Dosya Gezgini'nde açın; içinde `package.json` dosyasını görüyor olmalısınız.
2. Üstteki **adres çubuğuna** bir kez tıklayın (klasör yolunun yazdığı yere) — yol düzenlenebilir
   hâle gelir ve maviye boyanır.
3. Oraya `cmd` yazıp **Enter**'a basın.
4. Siyah bir pencere açılır ve zaten klasörünüzü gösteriyordur.

*macOS'ta:*
1. **Terminal**'i açın (`Cmd+Boşluk`, `Terminal` yazın, Enter).
2. `cd ` yazın (sonunda bir boşluk olacak), sonra proje klasörünü Finder'dan sürükleyip Terminal
   penceresine bırakın — yol kendiliğinden yazılır. **Enter**'a basın.

Artık komut yazabileceğiniz bir pencereniz var. Bir satır yazıp Enter'a basarsınız, bilgisayar
altında cevap verir.

**B4. Ayar dosyanızı oluşturun**

Projede `.env.example` adında bir şablon var. Bunun tam olarak `.env` adında, sizin iki
değerinizle doldurulmuş bir kopyasına ihtiyacınız var.

En kolayı kopyayı terminale yaptırmaktır. Az önce açtığınız pencereye şunu yazın:

*Windows:*
```
copy .env.example .env
```

*macOS / Linux:*
```
cp .env.example .env
```

Enter'a basın. Şimdi yeni `.env` dosyasını bir metin düzenleyicide açın:

*Windows:*
```
notepad .env
```

*macOS:*
```
open -e .env
```

Dosya, örnek satırlarla açılır. Her `=` işaretinden sonraki örnek metni 3. adımda kopyaladığınız
gerçek değerle değiştirin; sonuç şöyle görünmeli:

```env
VITE_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_AbCdEf123456...
```

Önemli kurallar:
- `=` işaretinin etrafında boşluk olmasın.
- Değerlerin başına sonuna tırnak koymayın.
- `VITE_SUPABASE_URL` ve `VITE_SUPABASE_ANON_KEY` adlarını değiştirmeyin.

Dosyayı kaydedin (`Ctrl+S` / `Cmd+S`) ve düzenleyiciyi kapatın.

**B5. Kurun ve başlatın**

Terminale dönüp şunu yazın ve Enter'a basın:

```
npm install
```

Bu, projenin kullandığı kütüphaneleri indirir. Bir-iki dakika sürer ve bol bol yazı akar — bu
normaldir. Komut satırı size geri dönene kadar bekleyin.

Sonra şunu yazın:

```
npm run dev
```

Şuna benzer bir çıktı görürsünüz:

```
  ➜  Local:   http://localhost:5173/
```

Bu adresi tarayıcınızda açın. Giriş ekranı gelir.

Uygulamayı durdurmak için terminal penceresine tıklayıp `Ctrl+C` yapın. Sonra tekrar başlatmak
için B3'teki gibi klasörde terminal açıp yine `npm run dev` yazın — `npm install` yalnızca bir
kez gerekir.

</details>

---

### Bir şeyler ters giderse

| Gördüğünüz | Anlamı | Çözüm |
|------------|--------|-------|
| Beyaz sayfa, konsolda *Supabase ayarlari eksik* | İki değer bulunamadı | `.env` var mı, iki satır da yazılmış mı, tırnak yok mu bakın; sonra `npm run dev`'i yeniden başlatın. Vercel'de ise Environment Variables'ı kontrol edip yeniden yayınlayın. |
| `'npm' is not recognized` / `command not found: npm` | Node.js kurulu değil ya da terminal kurulumdan önce açılmış | Node.js'i kurun (B1), sonra terminali kapatıp yeniden açın. |
| Girişte *Invalid login credentials* | Hesap henüz yok | Supabase'de oluşturun — bkz. [Hesaplar ve kullanıcı yönetimi](#-hesaplar-ve-kullanıcı-yönetimi). |
| Giriş sayfası açılıyor ama gerisi çalışmıyor | 2. adımdaki SQL çalıştırılmamış veya hata vermiş | 2. adımı tekrarlayın ve kırmızı hata mesajı var mı bakın. |
| Önce çalışıyordu, şimdi hiçbir şey yüklenmiyor | Ücretsiz Supabase projesi bir hafta hareketsizlikten sonra duraklatılır | Supabase paneline girip projeyi yeniden başlatın. |

---

## 👥 Hesaplar ve kullanıcı yönetimi

Bu uygulamada **bilerek "Kayıt ol" düğmesi yoktur**. Adresinizi bulan biri kendi kendine hesap
açamaz — bütün hesapları siz oluşturursunuz. Herkese açık bir kurulumu güvenli kılan şey budur.

Bu bölümdeki her işlem **Supabase panelinde** yapılır. Bu, 1. adımda veritabanınızı
oluşturduğunuz web sitesidir. Oraya gitmek için:

1. **[supabase.com/dashboard](https://supabase.com/dashboard)** adresini açıp giriş yapın.
2. 1. adımda ad verdiğiniz projenize tıklayın.

Artık kendi veritabanınızın kontrol panelindesiniz. Aşağıdaki yönergelerde geçen menü, soldaki
menüdür.

---

### İlk hesabınızı oluşturun

Giriş yapabilmek için bunu bir kez yapmanız gerekir.

1. Sol menüden **Authentication**'a tıklayın (insan simgesi).
2. İçinden **Users**'ı seçin.
3. Sağ üstteki **Add user** düğmesine, sonra **Create new user**'a basın.
4. Küçük bir pencere açılır:
   - **Email address** — giriş yaparken kullanacağınız adres. Gerçek olmak zorunda değil ama tam
     olarak hatırlamanız gerekir.
   - **Password** — en az 6 karakter. Bir yere yazın.
   - **Auto Confirm User** — **bunu açın.** Açmazsanız Supabase, kullanıcının e-postadaki
     doğrulama bağlantısına tıklamasını bekler ve girişiniz reddedilir.
5. **Create user**'a basın.

Şimdi uygulamanızı açıp bu e-posta ve şifreyle giriş yapın. Bu andan itibaren eklediğiniz her
şey o hesaba aittir.

---

### Kapıyı tamamen kapatın

Uygulamada kayıt formu olmadığı için arayüzden kimse kayıt olamaz. Bunu veritabanı seviyesinde de
engellemek için — on saniye sürer, yapmaya değer:

1. Sol menü → **Authentication**.
2. **Sign In / Providers**'ı açın.
3. **Allow new users to sign up** ayarını bulun ve **kapatın**.

Bu kapalıyken yalnızca sizin elle oluşturduğunuz hesaplar giriş yapabilir.

---

### Başkasına hesap açın

*İlk hesabınızı oluşturun* adımlarını onun e-posta adresiyle tekrarlayın, sonra ona şunları
gönderin:

- uygulamanızın adresi,
- onun için belirlediğiniz e-posta ve şifre.

Başka bir şey değiştirmemesini söyleyin. Her kişi **yalnızca kendi** kelimelerini, istatistiklerini
ve rekorlarını görür — sizinkileri göremez, siz de onunkileri göremezsiniz. Bu ayrımı uygulama
ekranı değil, veritabanının kendisi zorunlu kılar; yani biri web sitesinin kodunu kurcalasa bile
geçerliliğini korur.

Her kişi ayrıca **kendi yapay zekâ anahtarlarını** uygulamanın Ayarlar sayfasına girer;
anahtarlar hesaplar arasında paylaşılmaz.

---

### Şifre değiştirme veya kullanıcı silme

Sol menü → **Authentication** → **Users**. İlgili satırı bulun ve sonundaki menüyü açın
(**⋯** düğmesi):

- **Reset password** — onun için doğrudan yeni bir şifre yazarsınız.
- **Send password recovery** — ona sıfırlama bağlantısı e-postalar. Bu yalnızca Supabase'de
  e-posta gönderimini ayarladıysanız çalışır; küçük ve kişisel bir kurulumda *Reset password*
  daha pratiktir.
- **Delete user** — hesabı **ve ona ait her şeyi** siler: o kişinin tüm kelimeleri,
  istatistikleri ve rekorları. Geri alınamaz.

---

### Ayrım nasıl çalışıyor?

Her kelime, her günlük istatistik ve her rekor, onu oluşturan hesabın kimliğiyle damgalanır.
Veritabanında şöyle bir kural vardır: *bu satırı yalnızca isteği yapan hesaba aitse döndür.*

Uygulamanın içinde "bana hepsini göster" diye bir yol veya yönetici geçişi yoktur. Biri tarayıcı
konsolunu açıp ön yüz kodunu baştan yazsa bile veritabanı yine boş cevap verir.

---

## 🤖 Yapay zekâ — kendi anahtarınızla

Yapay zekâ tamamen isteğe bağlıdır. Hiç anahtar olmadan da uygulama eksiksiz bir kelime
uygulamasıdır; yapay zekâ düğmeleri sadece anahtarın eksik olduğunu bildirir.

**Anahtarlar bu depoda, derlemede veya herhangi bir sunucuda saklanmaz.** Her kullanıcı kendi
anahtarını uygulamanın **Ayarlar** sayfasına girer ve anahtar yalnızca o tarayıcının yerel
belleğinde tutulur.

### Hangi sağlayıcı, hangi iş

Ayarlar → **Yapay zeka** bölümünde her işe ayrı ayrı sağlayıcı ve model atarsınız:

| İş | Ne yapar |
|----|----------|
| Kelime ekleme | Artikel, anlamlar, örnek cümle, gramer notu doldurur |
| Günün hikâyesi | Almanca metni ve çevirisini yazar |
| Yapay zekâ pratiği | Alıştırma cümlelerini kurar ve cevabınızı değerlendirir |
| Sohbet asistanı | Sorularınızı yanıtlar |

Her model kartında tahminî **güç** ve **hız** göstergesi vardır; en güçlü model işaretlenir.
Böylece zor gramer açıklamalarına güçlü, günlük işlere hızlı model atayabilirsiniz.

Seçtiğiniz sağlayıcının anahtarı yoksa uygulama hata vermek yerine diğerine geçer.

### Anahtarları nereden alırsınız

| Sağlayıcı | Ne için | Anahtar |
|-----------|---------|---------|
| **Google Gemini** | Tüm yapay zekâ işleri | [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) |
| **Groq** | Tüm yapay zekâ işleri | [console.groq.com/keys](https://console.groq.com/keys) |
| **ElevenLabs** | Doğal ses (isteğe bağlı) | [elevenlabs.io](https://elevenlabs.io/app/settings/api-keys) |

Üçünün de ücretsiz planı var. Limitleri sık değiştiği için burada yazılı bir sayıya güvenmek
yerine sağlayıcının kendi fiyat sayfasına bakın. Pratik tavsiyeler:

- Ücretsiz kotalar genelde **dakika başına** ve **gün başına** olur. Limite takılırsanız uygulama
  bunu açıkça söyler — biraz bekleyin ya da Ayarlar'dan daha hafif bir model seçin.
- En çok jeton harcayan yerler **hikâye** ve **yapay zekâ pratiği**. Hikâyede daha az kelime veya
  daha kısa uzunluk seçmek tüketimi belirgin şekilde düşürür.
- Pratikteki **"Kendim kontrol edeyim"** düğmesi hiçbir şey harcamaz — karşılaştırmayı yerelde
  yapar.

---

## 🌍 Yayına alma

Uygulama statik bir sitedir, dolayısıyla her statik sunucu işe yarar. En kolayı
[Vercel](https://vercel.com).

### Vercel

1. Projeyi kendi GitHub deponuza yükleyin.
2. Vercel'de **Add New… → Project** deyip o depoyu içe aktarın.
3. Vercel, Vite'ı otomatik tanır (derleme `npm run build`, çıktı `dist`).
4. Dağıtmadan önce **Environment Variables** bölümünü açın ve `.env` dosyanızdaki iki değeri
   ekleyin: `VITE_SUPABASE_URL` ve `VITE_SUPABASE_ANON_KEY`.
5. **Deploy**'a basın.

> [!TIP]
> Ortam değişkenleri **derleme anında** okunur. Sonradan birini değiştirirseniz etkili olması
> için yeniden dağıtmanız gerekir.

Vercel'in ücretsiz **Hobby** planı ticari olmayan projeler içindir ve ayda 100 GB veri transferi
sunar — kişisel bir kelime uygulamasının kullanacağından kat kat fazlası.

### Diğer sunucular

Statik dosya sunabilen her yer olur: Netlify, Cloudflare Pages, GitHub Pages veya kendi
nginx'iniz. `npm run build` ile derleyip `dist/` klasörünü sunun. Bilinmeyen yolların
`index.html`'e düşmesini sağlayın.

### Projeyi GitHub'a yükleme

Kodu fork etmek yerine ZIP olarak indirdiyseniz, hiç terminal kullanmadan da yayınlayabilirsiniz:

1. **[github.com/new](https://github.com/new)** adresine gidin (önce giriş yapın).
2. **Repository name:** `WortSchatz`. **Public** veya **Private** seçin — ikisi de Vercel ile
   çalışır. Kutucukların hiçbirini işaretlemeyin (README veya .gitignore **eklemeyin**; projede
   zaten var).
3. **Create repository**'ye basın.
4. Açılan sayfada **uploading an existing file** bağlantısına tıklayın.
5. Bilgisayarınızdaki proje klasörünü açın ve içindeki her şeyi seçin — klasörleri (`src`,
   `public`, `supabase`, `scripts`, `docs`) *ve* tek dosyaları (`package.json`,
   `index.html`, `README.md`, …). Hepsini tarayıcı penceresine sürükleyin.
6. Tüm dosyalar listede görünene kadar bekleyin, `ilk yükleme` gibi kısa bir mesaj yazın ve
   **Commit changes**'e basın.

> [!CAUTION]
> Web yükleyicisi **`.gitignore`'u yok sayar**. Sürüklemeden önce klasörde `.env`,
> `node_modules` veya `dist` **bulunmadığından** emin olun. Varsa önce silin veya taşıyın —
> buraya yüklenen bir `.env` veritabanı anahtarınızı bütün internete açar.

README'niz deponun ana sayfasında otomatik olarak görünür; etkinleştirmeniz gereken bir şey
yoktur. GitHub, en üst klasördeki `README.md` dosyasını her zaman kendiliğinden gösterir.

---

## 📊 Ücretsiz plan limitleri ve içinde kalma yolları

**Supabase Free** (Supabase'in fiyat sayfasından doğrulandı):

| Kaynak | Ücretsiz plan |
|--------|---------------|
| Veritabanı boyutu | 500 MB |
| Dışarı veri (egress) | Ayda 5 GB |
| Aylık aktif kullanıcı | 50.000 |
| API isteği | Sınırsız |
| Dosya depolama | 1 GB |
| Aktif proje | 2 |

> [!WARNING]
> **Ücretsiz projeler bir hafta hareketsiz kalırsa duraklatılır.** Uygulamayı bir hafta
> kullanmazsanız proje duraklatılır ve siz Supabase panelinden geri başlatana kadar uygulama
> açılmaz. Hiçbir veri kaybolmaz — ama uygulamayı günlük kullanıyorsanız düzenli açın ya da
> planı yükseltin.

Pratikte bu limitleri aşmak çok zordur:

- ~1.200 kelimelik bir sözlük veritabanında **1 MB'ın** çok altındadır.
- Uygulama kelime listesinin bellekte **tek bir ortak kopyasını** tutar ve Realtime ile günceller;
  sekme değiştirmek yeniden indirme yapmaz. ~1.200 kelimenin tam listesi sıkıştırılmış hâlde
  yaklaşık **140 KB**'dır; yani 5 GB'lık sınıra yaklaşmanız için binlerce tam yükleme gerekir.
- Günlük istatistikler günde bir küçük satırdır — bir yıllık kullanım birkaç on kilobayt eder.
  Silmeyin: çalışma serisi bu kayıtlar üzerinden geriye doğru hesaplanır.

---

## 🔐 Güvenlik notları

- **Her tabloda Row Level Security açıktır.** Çıkış yapmış bir istek hiçbir şey okuyamaz; giriş
  yapmış bir istek yalnızca kendi satırlarını görür. Bunu arayüz değil, Postgres zorunlu kılar.
- **Publishable / `anon` anahtarı zaten herkese açıktır.** Kullanıcıyı değil, uygulamayı tanımlar.
  Tek başına kimsenin verisine erişim vermez.
- **Secret / `service_role` anahtarını bu projeye asla koymayın.** O, güvenlik kurallarını
  tamamen atlar. Ona ihtiyaç duyan işler sunucu tarafında olmalıdır; bu projede sunucu tarafı yok.
- **Yapay zekâ anahtarları tarayıcıda kalır.** Kullanıcının kendi makinesindeki yerel belleğe
  yazılır ve yalnızca ilgili sağlayıcının API'sine gönderilir. Depoda veya derlemede yer almaz.
- **`.env` git tarafından yoksayılır**, `.env.example` yalnızca örnek değerler içerir.
- Bu projeyi çatallayıp yayınlarsanız, gerçek bir `.env` dosyasını yanlışlıkla yüklemediğinizden
  emin olun. GitHub'ın web arayüzünden dosya yüklemek **`.gitignore`'u dikkate almaz** — yalnızca
  gerçekten kontrol ettiğiniz dosyaları yükleyin.

---

## 🗓️ Bilinen davranış

**Öğrenme günü cihazınızın saatine göre işler.** Bir kelimeyi tekrar ettiğinizde uygulama,
kullandığınız cihazın tarihini kaydeder. Çoğu kullanıcı için istenen davranış budur: gününüz,
nerede yaşıyorsanız oranın gece yarısında döner ve hiçbir ayar gerekmez.

Bunun bedeli şudur: aynı hesabı farklı saat dilimlerindeki cihazlarda kullanırsanız veya bir
saat dilimini geçerek seyahat ederseniz, bir çalışma komşu güne düşüp seriyi kısa süre
etkileyebilir. Kelimeleriniz ve tekrar programınız etkilenmez, yalnızca günlük sayaç. Gün
sınırını kullanıcı başına ayarlanabilir yapmak yol haritasında.

---

## 🌐 Çok dilli arayüz

Arayüz **Türkçe, Azerbaycanca ve Almanca** olarak gelir; üst çubuktan istediğiniz an
değiştirilir ve seçiminiz hatırlanır.

Üç şey bilerek arayüz dilinden **ayrıdır**, çünkü bunlar içerik, kabuk değil:

- **yeni kelimenin anlamının** yazıldığı dil (Türkçe / Azerbaycanca / İngilizce),
- **hikâye çevirisinin** dili (Türkçe / Azerbaycanca / İngilizce),
- **sohbet asistanının cevap verdiği** dil.

Kelime anlamı için Almanca sunulmaz — Almanca bir kelimenin Almanca tanımı orada işinize yaramaz.
Asistanda ise sunulur, tam daldırma isteyenler için.

### Yeni dil ekleme

1. `src/i18n/az.js` dosyasını `src/i18n/<kod>.js` olarak kopyalayıp değerleri çevirin.
2. `src/i18n/index.jsx` içinde tanıtın (`DILLER` ve `SOZLUKLER`).
3. Denetleyiciyi çalıştırın:

```bash
node scripts/dil-yoxla.cjs
```

Bir sözlükte eksik olan, kodda kullanılıp sözlükte bulunmayan veya tanımlanıp hiç kullanılmayan
anahtarları bildirir. Üçü de temiz olmalıdır.

---

## 🧩 Proje yapısı

```
src/
├── components/     Her ekran için bir bileşen + CSS ikilisi
├── i18n/           Dil sözlükleri (düz anahtar → metin) ve sağlayıcı
├── lib/
│   ├── aiClient.js   Ortak Gemini/Groq katmanı: JSON modu, hata çevirisi
│   ├── aiTasks.js    Hangi yapay zekâ işini hangi sağlayıcı/model görür
│   ├── apiKeys.js    Kullanıcı anahtarları için güvenli yerel bellek erişimi
│   ├── db.js         Supabase sorguları ve yazma işlemleri
│   └── store.js      Ortak kelime önbelleği + Realtime aboneliği
└── utils/          SRS algoritması, arama, dışa aktarma, ses, promptlar

supabase/migrations/   Şemanın tamamını kuran tek SQL dosyası
scripts/dil-yoxla.cjs  Çeviri eksiği denetleyicisi
```

---

## 🗺️ Yol haritası

- [ ] Yönetim paneli: uygulama içinden kullanıcı yönetimi ve kayıt aç/kapa anahtarı
      (gizli anahtarın tarayıcıya ulaşmaması için sunucu tarafı bileşen gerekir)
- [ ] Gün sınırı için kullanıcı başına saat dilimi ayarı
- [ ] Daha fazla arayüz dili
- [ ] CSV / Anki içe aktarma

---

## 📄 Lisans

[MIT](LICENSE) — dilediğinizi yapın, garanti verilmez.
