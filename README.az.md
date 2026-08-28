<div align="center">

# 📘 WortSchatz

**Aralıqlı təkrar, yapay zəka dəstəyi və üçdilli interfeysi olan, öz serverinizdə işləyən Alman dili söz tətbiqi.**

Sözləriniz sizin, bazanız sizin, API açarlarınız sizin. Heç nə kiminləsə paylaşılmır.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com)

[English](README.md) · [Türkçe](README.tr.md) · **Azərbaycanca** · [Deutsch](README.de.md)

</div>

---

## Bu nədir?

WortSchatz şəxsi Alman dili söz tətbiqidir. Sözləri siz əlavə edirsiniz, tətbiq onları nə vaxt
təkrar etməli olduğunuza qərar verir və müxtəlif üsullarla məşq etdirir. İstəsəniz öz yapay zəka
açarınızı qoşub yeni sözləri avtomatik doldura, öz sözlərinizdən qısa hekayələr yazdıra, tərcümə
məşqləri edə və Alman dili köməkçisi ilə söhbət edə bilərsiniz.

Bu SaaS **deyil**. Mərkəzi server, ortaq hesab sistemi və ya məlumat toplama yoxdur. Öz Supabase
layihənizi açır, bir SQL faylını işlədirsiniz və tətbiq tamamilə sizindir. Hər istifadəçinin
məlumatı baza səviyyəsində Row Level Security ilə ayrılır.

> [!NOTE]
> Qeydiyyat qəsdən bağlıdır. Hesabları Supabase panelindən siz yaradırsınız —
> bax [Hesablar və istifadəçi idarəsi](#-hesablar-və-istifadəçi-idarəsi). Şəxsi və ya kiçik qrup
> istifadəsi üçün ən təhlükəsiz quruluş budur.

---

## 📑 Mündəricat

- [Özəlliklər](#-özəlliklər)
- [Ekran görüntüləri](#-ekran-görüntüləri)
- [Texnologiyalar](#-texnologiyalar)
- [Quraşdırma](#-quraşdırma)
- [Hesablar və istifadəçi idarəsi](#-hesablar-və-istifadəçi-idarəsi)
- [Yapay zəka — öz açarınızla](#-yapay-zəka--öz-açarınızla)
- [Yayına çıxarma](#-yayına-çıxarma)
- [Pulsuz plan limitləri](#-pulsuz-plan-limitləri-və-onların-içində-qalmaq)
- [Təhlükəsizlik qeydləri](#-təhlükəsizlik-qeydləri)
- [Bilinən davranış](#-bilinən-davranış)
- [Çoxdilli interfeys](#-çoxdilli-interfeys)
- [Layihə quruluşu](#-layihə-quruluşu)
- [Yol xəritəsi](#-yol-xəritəsi)
- [Lisenziya](#-lisenziya)

---

## ✨ Özəlliklər

Tətbiq **yeddi ekran** və hər yerdən açıla bilən bir **asistandan** ibarətdir. Bu bölmə hər
birinin nə üçün olduğunu izah edir.

### 🔁 Təkrar — əsas dövrə

Hər gün açdığınız ekran. Yalnız həqiqətən vaxtı çatmış sözləri, bir-bir göstərir.

Karta toxunanda çevrilir. Ön üzdə Alman sözü, artikli rənglə ayrılmış şəkildə (`der` mavi,
`die` qırmızı, `das` yaşıl); arxa üzdə mənası, qrammatika qeydi (cəm, Partizip II, hansı halı
tələb etdiyi) və nümunə cümlə. Dinamik düyməsi sözü Almanca səsləndirir.

Sonra özünüzü dörd səviyyədə qiymətləndirirsiniz — **Çətin · Düşündürdü · Bildim · Çox asan** —
və cədvəl sözün nə vaxt qayıdacağını müəyyən edir. Bu, klassik SM-2 aralıqlı təkrar
alqoritmidir: hər sözün öz aralığı və asanlıq əmsalı var, düzgün cavablar onu irəli itələyir,
səhvlər geri çəkir. Aralıqlar tədricən böyüyür və 60 gündə dayanır ki, heç bir söz rotasiyadan
tamamilə itməsin.

İki əlavə imkan: ön üzdə **Alman sözünün, yoxsa mənasının** görünəcəyini təyin edən düymə (hər
iki istiqamətdə yadda saxlamanı məşq etmək üçün) və bugünkü dəstədə qalanları göstərən panel —
oradakı sözə toxunub onu sıranın əvvəlinə keçirə bilərsiniz.

### 📋 Söz siyahısı — lüğətiniz

İndiyə qədər əlavə etdiyiniz hər şey bir yerdə. Masaüstündə cədvəl, mobildə kart düzümü; hər
ikisi artikli, sözü, mənasını, etiketləri, öyrənmə faizini və növbəti təkrar tarixini göstərir.

- **Yazı səhvini bağışlayan axtarış.** Səhvlərə dözür; umlautları (`ö` ↔ `oe`), `ß` və
  Türk/Azərbaycan hərflərini normallaşdırır. Beləliklə `pəncərə`, `Pencere` və `fenster` eyni
  sətri tapır. Tam uyğunluq yoxdursa bunu deyir və boş səhifə əvəzinə ən yaxın nəticələri
  göstərir.
- Artikl, kateqoriya və irəliləyişə görə **süzgəclər və sıralama** — ən yeni, ən köhnə, A→Z, ən
  az öyrənilən, ən çox səhv.
- **Hər sahəni sətir içində redaktə**, lazım gələrsə xam SRS dəyərlərini (aralıq və növbəti
  təkrar tarixi) əl ilə dəyişib sözü yenidən planlaşdırma.
- **Bir kliklik əməliyyatlar:** sözü tam öyrənilmiş kimi işarələmək və ya silmək (təsdiq addımı
  ilə).
- **Uzun nümunə cümlələr** daşıya və kopyalaya biləcəyiniz kiçik pəncərədə açılır.
- Siyahını **Excel və ya PDF-ə ixrac**: sütunları, kateqoriyanı, səhifə istiqamətini və rəng
  temasını siz seçirsiniz. Həm sənədin məzmunu, həm faylın adı interfeys dilinə uyğun gəlir.
- 20 / 50 / 100 sətirlik **səhifələmə**, seçiminiz yadda qalır.

### ➕ Söz əlavə etmə — bir-bir və ya yapay zəka ilə

Qısa, üç addımlı forma: Alman sözü, sonra mənası və artikli, sonra istəyə bağlı təfərrüatlar
(nümunə cümlə, qrammatika qeydi, kateqoriya etiketləri).

Yapay zəka açarınız varsa **AI ilə doldur** düyməsi yalnız sözdən çıxış edərək hamısını
tamamlayır: artikl, əhəmiyyət sırası ilə düzülmüş mənalar, nümunə cümlə və yığcam qrammatika
qeydi. Mənanın hansı dildə yazılacağını interfeys dilindən asılı olmadan siz seçirsiniz. Siz
baxmadan heç nə yadda saxlanmır.

Forma həmçinin **söz artıq siyahınızdadırsa xəbərdarlıq edir** və mövcud qeydi göstərir; beləcə
fərqinə varmadan təkrar yaratmırsınız.

### 🎮 Məşq — beş fərqli çalışma yolu

Təkrar cədvəlindən ayrı oyun sahəsi; SRS planını pozmadan əlavə təkrar etmək istəyəndə işlənir.

| Rejim | Nə edirsiniz |
|-------|--------------|
| **Klassik qarışıq** | Artikli tapmaqla Almancasını yazmaq növbələşir. |
| **Zamana qarşı** | 60 saniyədə mümkün qədər çox artikli düzgün bilməyə çalışırsınız. |
| **Çoxseçimli** | Dörd variantdan düzgün mənanı seçirsiniz. |
| **Uyğunlaşdırma** | Alman sözlərini mənaları ilə beşlik qruplarla bağlayırsınız. |
| **Yapay zəka** | Verilən cümlələri Almancaya çevirib qiymətləndirirsiniz. |

Hər turdan əvvəl **neçə** söz və **hansılar** seçilir: tamamilə təsadüfi, ən az irəliləyən, ən
çox səhv, heç çalışılmamış və ya ən uzun müddətdir təkrar edilməyən. Xal toplayırsınız, ardıcıl
düzgün cavablarla seriya qurursunuz və sonda nəticə ekranı görürsünüz; ən yaxşı xalınız və ən
uzun seriyanız hər rejim üçün ayrı saxlanılır.

**Yapay zəka rejimi** ən əhatəlisidir. Seçdiyiniz səviyyəyə uyğun olaraq öz sözlərinizin ətrafında
nümunə cümlələr yazır, cümləni öz dilinizdə göstərir (üzərinə gələndə sözbəsöz qarşılığı çıxır)
və Alman tərcümənizi qiymətləndirir. İki şey onu praktik edir:

- **Pilləli ipucular.** Modelin öz ipuclarından əlavə, tətbiq cümlədən pulsuz ipucular çıxarır:
  neçə sözdən ibarət olduğu, sonra baş hərf maskası (`D·· F······ i·· o·····`), sonra ilk sözlər.
- **Anında öz-özünə yoxlama.** Cavabınızı hədəflə sözbəsöz müqayisə edir, modelə heç müraciət
  etmədən — düzgün, yalnız böyük-kiçik hərf fərqi, əskik və ya artıq; hər biri rəngli. Ani
  nəticə verir və API limitinizdən heç nə xərcləmir.

### 📈 İrəliləyiş — günlük panelin

"Bu gün haradayam" ekranı. Ən üstdə panel neçə sözün vaxtının çatdığını deyir və sizi birbaşa
təkrara aparır; gün bitibsə təbrik edir. Yanında bir halqa lüğətinizin nə qədərinin
öyrənildiyini göstərir.

Altında: **çalışma seriyanız**, bugünkü fəallığınız və gözləyən söz sayı; sonra sözlərinizi
ümumi / öyrənilib / öyrənilir / yeni deyə ayıran dörd kart.

Bu ekranda həmçinin **günün hekayəsi** var — *öz* sözlərinizi işlədərək qısa Alman mətni yazan
istəyə bağlı yapay zəka özəlliyi. Səviyyəni (A1–C1), 14 janrdan birini (gündəlik həyat, dialoq,
gülməli, sirr, macəra, xəbər, məktub, gündəlik qeydi, müsahibə, resept, nağıl, elmi-fantastik,
rəy yazısı, necə edilir), uzunluğu və hansı sözlərdən seçiləcəyini siz təyin edirsiniz. Hekayə
səsli oxuna, seçdiyiniz dilə tərcümə oluna və çətin sözləri üçün kiçik lüğətlə gələ bilər.

Ən altda ən çox işlətdiyiniz kateqoriyalar və ən çox səhv etdiyiniz sözlər.

### 📊 Statistika — ətraflı görünüş

Rəqəmlərin yaşadığı yer; yeddi panel şəklində:

- Xülasə: ümumi söz, neçəsi öyrənilib, çalışma seriyası, bugünkü fəallıq.
- **Öyrənmə vəziyyəti** — öyrənilib / öyrənilir / yeni bölgüsü.
- **Artikl bölgüsü** — sözlərinizin `der`, `die`, `das` arasında paylanması.
- **7 günlük proqnoz** — qarşıdakı hər günün neçə təkrar gətirəcəyi; beləcə yığılma sizi
  hazırlıqsız yaxalamır.
- **Kateqoriya hakimiyyəti** — hər kateqoriya üçün bir irəliləyiş zolağı.
- **30 günlük fəallıq** — son bir aydakı təkrarlar və məşq sualları.
- **Şəxsi rekordlar** — hər məşq rejimi üçün ən yaxşı xal və ən uzun seriya; Çaylaq / Usta /
  Əfsanə nişanları ilə.

Ən altda **tək bir sözün karnesi** var: axtarırsınız və o sözlə neçə dəfə qarşılaşdığınızı, neçə
dəfə səhv etdiyinizi, öyrənmə faizini və çətinlik çəkdikcə qalxıb düzgün bildikcə düşən çətinlik
indeksini görürsünüz.

### ⚙️ Ayarlar

İki tab.

**API açarları** — hər xidmət (Groq, Gemini, ElevenLabs) üçün bir sahə; standart olaraq maskalı,
göstər/gizlə düyməsi ilə, açarın təyin olunub-olunmadığını deyən nişan və açarı haradan
alacağınıza dair birbaşa keçid. ElevenLabs sahəsində **test düyməsi** var; nümunə cümləni
səsləndirərək açarı elə orada yoxlaya bilərsiniz.

**Yapay zəka** — hər yapay zəka işinə ayrıca provayder *və* model təyin edirsiniz: söz əlavə
etmə, günün hekayəsi, yapay zəka məşqi və söhbət asistanı. Hər model kartı təxmini **güc** və
**sürət** göstərir və mövcud ən güclü modeli işarələyir; beləcə çətin qrammatika izahlarına
güclü, gündəlik işə sürətli model verə bilərsiniz. Dəyişikliklər dərhal qüvvəyə minir.

### 💬 Asistan — hər ekranda

Küncdəki söhbət qabarcığı, başqa iş görərkən də əlçatandır. Lüğətinizi bildiyi üçün öz
sözləriniz haqqında sual verə bilərsiniz.

Sürətli əməliyyat düymələri tez-tez lazım olanları əhatə edir: söz əlavə et, cümləmi düzəlt,
sözü izah et, qrammatika sualı, danışıq praktikası, çətin sözlərim, məni yoxla, nümunə cümlələr.
İstəsəniz sərbəst də yaza bilərsiniz.

Söz əlavə etməsini istəyəndə siyahınıza birbaşa yazmır — əvvəlcə redaktə edib təsdiqləyəcəyiniz
kartı doldurur. **Cavab dili öz ayarıdır**, yəni izahları Türkçe oxuya bilərsiniz, Alman nümunələr
Almanca qalır. Provayder və modeli də söhbətdən çıxmadan buradan dəyişə bilərsiniz.

### Tətbiqin ümumində

- **Üç interfeys dili** — Türkçe, Azərbaycanca və Almanca — üst zolaqdan istənilən an dəyişilir,
  seçiminiz yadda qalır.
- **Ani sinxron.** Söz siyahınız bir dəfə yüklənir, bütün ekranlar eyni nüsxəni bölüşür və
  Supabase Realtime ilə güncəl saxlanılır. Tab dəyişmək heç nəyi yenidən yükləmir; bir yerdəki
  redaktə eyni anda hər yerdə görünür.
- **Telefonda işləyir.** Düzüm kiçik ekranlara uyğunlaşır: altda naviqasiya zolağı, kart
  şəklində siyahılar, tam ekran asistan və barmaq ölçüsündə cavab düymələri.
- **Səsləndirmə.** Açar varsa ElevenLabs ilə Alman tələffüzü, yoxsa avtomatik olaraq brauzerin
  öz Alman səsi.
- **Məlumatınız sizdə qalır.** Hər sətir bir hesaba aiddir və bazanın özü başqasınınkini
  qaytarmaqdan imtina edir — bax [Təhlükəsizlik qeydləri](#-təhlükəsizlik-qeydləri).

---

## 📸 Ekran görüntüləri

<div align="center">

| Təkrar | Söz siyahısı |
|:--:|:--:|
| <img src="docs/screenshots/review.png" width="400" alt="Təkrar kartları"> | <img src="docs/screenshots/list.png" width="400" alt="Söz siyahısı"> |

| Məşq | İrəliləyiş |
|:--:|:--:|
| <img src="docs/screenshots/practice.png" width="400" alt="Məşq rejimləri"> | <img src="docs/screenshots/progress.png" width="400" alt="İrəliləyiş səhifəsi"> |

</div>

---

## 🧱 Texnologiyalar

| Qat | Seçim |
|-----|-------|
| İnterfeys | React 18 + Vite, dizayn dəyişənli sadə CSS |
| Arxa uc | Supabase (Postgres, Auth, Row Level Security, Realtime) |
| Qrafiklər | Recharts |
| İxrac | ExcelJS, jsPDF |
| Yapay zəka | Google Gemini və/və ya Groq — istifadəçinin öz açarı, birbaşa brauzerdən |
| Səs | ElevenLabs (istəyə bağlı), Web Speech API ehtiyatı ilə |

Yazacağınız, yayınlayacağınız və ya yamaq vuracağınız server yoxdur. Təhlükəsizlik qaydalarını
baza tətbiq edir.

---

## 🚀 Quraşdırma

Bu təlimat **heç bir texniki bilik olmadığını** güman edir. Hər addımda dəqiq nəyə klikləyəcəyiniz
və nə yazacağınız göstərilir. Terləşməyin — hamısı təxminən 15 dəqiqə çəkir.

İki hissə var:

1. **Bazanızı yaradın** (1–3-cü addımlar) — bunu hamı etməlidir.
2. **Tətbiqi işə salın** (4-cü addım) — *ya* internet üzərindən (heç nə quraşdırmadan) *ya da*
   öz kompüterinizdə.

---

### 1-ci addım · Pulsuz Supabase layihəsi yaradın

Supabase sözlərinizi saxlayacaq xidmətdir. Pulsuz plan tam bəs edir.

1. **[supabase.com](https://supabase.com)** saytına keçin və **Start your project** düyməsinə
   basın. GitHub hesabınızla və ya e-poçtla qeydiyyatdan keçin.
2. İçəri girdikdən sonra yaşıl **New project** düyməsinə klikləyin.
3. Formanı doldurun:
   - **Name** — istədiyiniz ad, məsələn `wortschatz`.
   - **Database Password** — *Generate a password* deyin və **çıxan şifrəni bir mətn faylına
     köçürüb saxlayın**. Bir daha göstərilmir. (Bu tətbiq üçün lazım olmayacaq, amma sonradan
     itirmək əziyyətdir.)
   - **Region** — yaşadığınız yerə ən yaxın olanı seçin. Tətbiq daha sürətli açılır.
4. **Create new project** deyin və təxminən bir dəqiqə gözləyin.

---

### 2-ci addım · Cədvəlləri yaradın

Hazırda bazanız boşdur. Bu addım tətbiqin ehtiyac duyduğu hər şeyi qurur və bir dəfəlik
kopyala-yapışdır əməliyyatıdır.

1. Layihənizin sol menyusundan **SQL Editor**-a klikləyin.
2. Yuxarıdakı **New query** düyməsinə basın.
3. İndi bu depodakı
   **[`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql)** faylını açın.
   GitHub-da fayla klikləyin, sonra **Raw** düyməsinə basın (və ya kopyalama nişanına), hamısını
   seçin (`Ctrl+A`, Mac-da `Cmd+A`) və kopyalayın (`Ctrl+C` / `Cmd+C`).
4. Supabase-dəki SQL Editor-a qayıdın, böyük boş qutunun içinə klikləyib yapışdırın
   (`Ctrl+V` / `Cmd+V`).
5. Sağ aşağıdakı yaşıl **Run** düyməsinə basın (və ya `Ctrl+Enter`).

**Success. No rows returned** yazısını görməlisiniz. Bu düzgündür — bu əmr cədvəl yaradır, məlumat
qaytarmır.

> [!NOTE]
> Bu fayl üç cədvəli, hər istifadəçinin sözlərini gizli saxlayan təhlükəsizlik qaydalarını və
> canlı yenilənmə ayarlarını qurur. İki dəfə işlətməyin zərəri yoxdur.

---

### 3-cü addım · İki bağlantı dəyərini kopyalayın

Tətbiq bazanızın *harada* olduğunu və onunla *necə* danışacağını bilməlidir. Bunlar bir azdan
yapışdıracağınız iki mətn parçasıdır.

1. Sol menyunun ən altındakı **dişli çarx (Settings)** nişanına klikləyin.
2. **API Keys** bölməsini açın.
3. **API Keys** tabında **Publishable key**-i tapın. `sb_publishable_…` ilə başlayır. Yanındakı
   kopyalama nişanına basıb müvəqqəti olaraq bir mətn faylına yapışdırın.
   - Səhifədə hələ açar yoxdursa əvvəlcə **Create new API keys**-ə basın.
   - Layihəniz köhnədirsə və yalnız **Legacy API Keys** görünürsə, o tabı açıb **`anon`** açarını
     kopyalayın. `eyJ…` ilə başlayır. Hər ikisi işləyir.
4. Həmçinin **Project URL** lazımdır. Panelin yuxarısındakı **Connect** düyməsinə basın; ünvan
   `https://abcdefghijklmnop.supabase.co` şəklindədir. Onu da kopyalayın.

> [!IMPORTANT]
> Eyni səhifədə **Secret key** (`sb_secret_…`) və ya **`service_role`** açarını görəcəksiniz.
> **Onları burada əsla işlətməyin** və kimsə ilə paylaşmayın. Bazanıza tam giriş verir və bütün
> təhlükəsizlik qaydalarını keçir. Bu tətbiqə yalnız **publishable / anon** açarı qoyulur — o,
> veb saytda görünmək üçün nəzərdə tutulub.

---

### 4-cü addım · Tətbiqi işə salın

İndi iki yoldan birini seçin.

<details open>
<summary><b>A yolu — Heç nə quraşdırmadan internetə çıxarın (yeni başlayanlar üçün tövsiyə)</b></summary>

<br>

Terminala, Node.js-ə və ya hər hansı proqrama ehtiyacınız olmayacaq. Hər şey brauzerdə baş verir.

**A1. Kodu öz GitHub hesabınıza alın**

- Bunu GitHub-da oxuyursunuzsa, sağ yuxarıdakı **Fork** düyməsinə basıb təsdiqləyin. Artıq öz
  nüsxəniz var.
- (Kodu ZIP kimi endirmisinizsə, aşağıdakı
  [Layihəni GitHub-a yükləmək](#layihəni-github-a-yükləmək) bölməsinə baxın.)

**A2. Vercel-ə qoşun**

1. **[vercel.com](https://vercel.com)** saytına keçib GitHub hesabınızla qeydiyyatdan keçin.
2. **Add New…** → **Project** deyin.
3. Siyahıda `WortSchatz` deponuzu tapıb **Import**-a basın.
4. Vercel layihəni avtomatik tanıyır. Quruluş ayarlarını **dəyişməyin**.

**A3. İki dəyərinizi yapışdırın**

Elə həmin ekranda **Environment Variables** bölməsini açın və iki qeyd əlavə edin:

| Name (ad) | Value (dəyər) |
|-----------|---------------|
| `VITE_SUPABASE_URL` | 3-cü addımda kopyaladığınız Project URL |
| `VITE_SUPABASE_ANON_KEY` | 3-cü addımda kopyaladığınız publishable / anon açarı |

Solda adı yazın, sağa dəyəri yapışdırın və hər biri üçün **Add**-ə basın.

**A4. Yayına çıxarın**

**Deploy**-a basın və bir-iki dəqiqə gözləyin. Vercel sizə
`https://wortschatz-adiniz.vercel.app` kimi bir ünvan verir. Açın — giriş ekranını görməlisiniz.

İndi hesabınızı yaratmaq üçün
[Hesablar və istifadəçi idarəsi](#-hesablar-və-istifadəçi-idarəsi) bölməsinə keçin.

> [!TIP]
> İki dəyərdən birini sonradan dəyişsəniz, təsir etməsi üçün **yenidən yaymalısınız**:
> Vercel → layihəniz → **Deployments** → ən üstdəkinin ⋯ menyusu → **Redeploy**.

</details>

<details>
<summary><b>B yolu — Öz kompüterinizdə işlədin</b></summary>

<br>

İnkişaf etdirmək istəyirsinizsə və ya yerli işlətməyi üstün tutursunuzsa bunu seçin.

**B1. Node.js quraşdırın**

Node.js layihəni işlədən alətdir.

1. **[nodejs.org](https://nodejs.org)** saytına keçin və **LTS** yazan versiyanı endirin.
2. Endirdiyiniz faylı açın və quraşdırmada həmişə İrəli/Davam deyərək standart ayarlarla qurun.
3. Quraşdırma istəyirsə kompüteri yenidən başladın.

**B2. Layihəni endirin**

Layihənin GitHub səhifəsində yaşıl **Code** düyməsi → **Download ZIP**. Sonra endirdiyiniz fayla
sağ klikləyib **Hamısını çıxart** (Windows) deyin və ya iki dəfə klikləyin (Mac). Əlinizdə
`WortSchatz` kimi bir qovluq olur.

Həmin qovluğu asan tapacağınız yerə, məsələn İş masasına köçürün.

**B3. Terminalı *həmin qovluğun içində* açın**

İnsanların ən çox ilişdiyi yer buradır, ona görə dəqiq izah edirəm.

*Windows-da:*
1. Layihə qovluğunu Fayl Explorer-də açın; içində `package.json` faylını görməlisiniz.
2. Yuxarıdakı **ünvan zolağına** bir dəfə klikləyin (qovluq yolunun yazıldığı yerə) — yol
   redaktə oluna bilən hala gəlir və maviyə boyanır.
3. Ora `cmd` yazıb **Enter**-ə basın.
4. Qara bir pəncərə açılır və artıq sizin qovluğu göstərir.

*macOS-da:*
1. **Terminal**-ı açın (`Cmd+Boşluq`, `Terminal` yazın, Enter).
2. `cd ` yazın (sonunda bir boşluq olsun), sonra layihə qovluğunu Finder-dən sürüyüb Terminal
   pəncərəsinə buraxın — yol öz-özünə yazılır. **Enter**-ə basın.

Artıq əmr yaza biləcəyiniz bir pəncərəniz var. Bir sətir yazıb Enter-ə basırsınız, kompüter
altında cavab verir.

**B4. Ayar faylınızı yaradın**

Layihədə `.env.example` adlı bir şablon var. Bunun tam olaraq `.env` adlı, sizin iki dəyərinizlə
doldurulmuş nüsxəsi lazımdır.

Ən asanı nüsxəni terminala etdirməkdir. Az əvvəl açdığınız pəncərəyə bunu yazın:

*Windows:*
```
copy .env.example .env
```

*macOS / Linux:*
```
cp .env.example .env
```

Enter-ə basın. İndi yeni `.env` faylını mətn redaktorunda açın:

*Windows:*
```
notepad .env
```

*macOS:*
```
open -e .env
```

Fayl nümunə sətirlərlə açılır. Hər `=` işarəsindən sonrakı nümunə mətni 3-cü addımda
kopyaladığınız həqiqi dəyərlə əvəz edin; nəticə belə görünməlidir:

```env
VITE_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_AbCdEf123456...
```

Vacib qaydalar:
- `=` işarəsinin ətrafında boşluq olmasın.
- Dəyərlərin əvvəlinə-sonuna dırnaq qoymayın.
- `VITE_SUPABASE_URL` və `VITE_SUPABASE_ANON_KEY` adlarını dəyişməyin.

Faylı yadda saxlayın (`Ctrl+S` / `Cmd+S`) və redaktoru bağlayın.

**B5. Qurun və başladın**

Terminala qayıdıb bunu yazın və Enter-ə basın:

```
npm install
```

Bu, layihənin işlətdiyi kitabxanaları endirir. Bir-iki dəqiqə çəkir və çoxlu yazı axır — bu
normaldır. Əmr sətri sizə qayıdana qədər gözləyin.

Sonra bunu yazın:

```
npm run dev
```

Buna bənzər bir çıxış görəcəksiniz:

```
  ➜  Local:   http://localhost:5173/
```

Bu ünvanı brauzerinizdə açın. Giriş ekranı gəlir.

Tətbiqi dayandırmaq üçün terminal pəncərəsinə klikləyib `Ctrl+C` edin. Sonra yenidən başlatmaq
üçün B3-dəki kimi qovluqda terminal açıb yenə `npm run dev` yazın — `npm install` yalnız bir dəfə
lazımdır.

</details>

---

### Nəsə səhv gedərsə

| Gördüyünüz | Mənası | Həlli |
|------------|--------|-------|
| Ağ səhifə, konsolda *Supabase ayarlari eksik* | İki dəyər tapılmadı | `.env` varmı, hər iki sətir yazılıbmı, dırnaq yoxdurmu — yoxlayın; sonra `npm run dev`-i yenidən başladın. Vercel-də isə Environment Variables-ı yoxlayıb yenidən yayın. |
| `'npm' is not recognized` / `command not found: npm` | Node.js quraşdırılmayıb və ya terminal quraşdırmadan əvvəl açılıb | Node.js-i quraşdırın (B1), sonra terminalı bağlayıb yenidən açın. |
| Girişdə *Invalid login credentials* | Hesab hələ yoxdur | Supabase-də yaradın — bax [Hesablar və istifadəçi idarəsi](#-hesablar-və-istifadəçi-idarəsi). |
| Giriş səhifəsi açılır, amma qalanı işləmir | 2-ci addımdakı SQL işlədilməyib və ya xəta verib | 2-ci addımı təkrarlayın və qırmızı xəta mesajı varmı baxın. |
| Əvvəl işləyirdi, indi heç nə yüklənmir | Pulsuz Supabase layihəsi bir həftə hərəkətsizlikdən sonra dayandırılır | Supabase panelinə girib layihəni bərpa edin. |

---

## 👥 Hesablar və istifadəçi idarəsi

Bu tətbiqdə **qəsdən "Qeydiyyat" düyməsi yoxdur**. Ünvanınızı tapan kimsə özü hesab aça bilmir —
bütün hesabları siz yaradırsınız. İctimai quraşdırmanı təhlükəsiz edən budur.

Bu bölmədəki hər əməliyyat **Supabase panelində** aparılır. Bu, 1-ci addımda bazanızı
yaratdığınız veb saytdır. Ora getmək üçün:

1. **[supabase.com/dashboard](https://supabase.com/dashboard)** ünvanını açıb daxil olun.
2. 1-ci addımda ad verdiyiniz layihəyə klikləyin.

Artıq öz bazanızın idarə panelindəsiniz. Aşağıdakı təlimatlarda deyilən menyu soldakı menyudur.

---

### İlk hesabınızı yaradın

Ümumiyyətlə daxil ola bilmək üçün bunu bir dəfə etməlisiniz.

1. Sol menyudan **Authentication**-a klikləyin (insan nişanı).
2. İçindən **Users**-i seçin.
3. Sağ yuxarıdakı **Add user** düyməsinə, sonra **Create new user**-ə basın.
4. Kiçik bir pəncərə açılır:
   - **Email address** — daxil olarkən işlədəcəyiniz ünvan. Həqiqi olmaq məcburiyyəti yoxdur,
     amma dəqiq yadda saxlamalısınız.
   - **Password** — ən azı 6 simvol. Bir yerə yazın.
   - **Auto Confirm User** — **bunu aktivləşdirin.** Aktivləşdirməsəniz Supabase istifadəçinin
     e-poçtdakı təsdiq linkinə klikləməsini gözləyir və girişiniz rədd edilir.
5. **Create user**-ə basın.

İndi tətbiqinizi açıb həmin e-poçt və şifrə ilə daxil olun. Bu andan etibarən əlavə etdiyiniz hər
şey həmin hesaba aiddir.

---

### Qapını tamamilə bağlayın

Tətbiqdə qeydiyyat forması olmadığı üçün interfeysdən kimsə qeydiyyatdan keçə bilmir. Bunu baza
səviyyəsində də bağlamaq üçün — on saniyə çəkir, dəyər:

1. Sol menyu → **Authentication**.
2. **Sign In / Providers**-i açın.
3. **Allow new users to sign up** ayarını tapıb **söndürün**.

Bu söndürülmüş halda yalnız sizin əl ilə yaratdığınız hesablar daxil ola bilər.

---

### Başqasına hesab açın

*İlk hesabınızı yaradın* addımlarını onun e-poçt ünvanı ilə təkrarlayın, sonra ona bunları
göndərin:

- tətbiqinizin ünvanı,
- onun üçün seçdiyiniz e-poçt və şifrə.

Başqa heç nəyi dəyişməməsini deyin. Hər kəs **yalnız öz** sözlərini, statistikasını və
rekordlarını görür — sizinkiləri görə bilmir, siz də onunkiləri. Bu ayrılığı tətbiq ekranı yox,
bazanın özü məcbur edir; yəni kimsə veb saytın kodunu dəyişsə belə qüvvədə qalır.

Hər kəs həmçinin **öz yapay zəka açarlarını** tətbiqin Ayarlar səhifəsinə yazır; açarlar
hesablar arasında paylaşılmır.

---

### Şifrə dəyişmə və ya istifadəçi silmə

Sol menyu → **Authentication** → **Users**. Müvafiq sətri tapın və sonundakı menyunu açın
(**⋯** düyməsi):

- **Reset password** — onun üçün birbaşa yeni şifrə yazırsınız.
- **Send password recovery** — ona sıfırlama linki göndərir. Bu, yalnız Supabase-də e-poçt
  göndərişini qurmusunuzsa işləyir; kiçik və şəxsi quraşdırmada *Reset password* daha praktikdir.
- **Delete user** — hesabı **və ona aid hər şeyi** silir: həmin şəxsin bütün sözləri,
  statistikası və rekordları. Geri qaytarıla bilməz.

---

### Ayrılıq necə işləyir?

Hər söz, hər günlük statistika və hər rekord onu yaradan hesabın kimliyi ilə damğalanır. Bazada
belə bir qayda var: *bu sətri yalnız sorğu edən hesaba aiddirsə qaytar.*

Tətbiqin içində "mənə hamısını göstər" yolu və ya admin keçidi yoxdur. Kimsə brauzer konsolunu
açıb ön uc kodunu yenidən yazsa belə, baza yenə boş cavab verər.

---

## 🤖 Yapay zəka — öz açarınızla

Yapay zəka tamamilə istəyə bağlıdır. Heç bir açar olmadan da tətbiq tam işlək söz tətbiqidir;
yapay zəka düymələri sadəcə açarın olmadığını bildirir.

**Açarlar bu depoda, quruluşda və ya hər hansı serverdə saxlanmır.** Hər istifadəçi öz açarını
tətbiqin **Ayarlar** səhifəsinə yazır və açar yalnız həmin brauzerin yerli yaddaşında qalır.

### Hansı provayder, hansı iş

Ayarlar → **Yapay zəka** bölməsində hər işə ayrıca provayder və model təyin edirsiniz:

| İş | Nə edir |
|----|---------|
| Söz əlavə etmə | Artikl, mənalar, nümunə cümlə, qrammatika qeydi doldurur |
| Günün hekayəsi | Alman mətnini və tərcüməsini yazır |
| Yapay zəka məşqi | Məşq cümlələrini qurur və cavabınızı qiymətləndirir |
| Söhbət asistanı | Suallarınızı cavablandırır |

Hər model kartında təxmini **güc** və **sürət** göstəricisi var, ən güclü model işarələnir.
Beləcə çətin qrammatika izahlarına güclü, gündəlik işə sürətli model təyin edə bilərsiniz.

Seçdiyiniz provayderin açarı yoxdursa, tətbiq xəta vermək əvəzinə digərinə keçir.

### Açarları haradan alırsınız

| Provayder | Nə üçün | Açar |
|-----------|---------|------|
| **Google Gemini** | Bütün yapay zəka işləri | [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) |
| **Groq** | Bütün yapay zəka işləri | [console.groq.com/keys](https://console.groq.com/keys) |
| **ElevenLabs** | Təbii səs (istəyə bağlı) | [elevenlabs.io](https://elevenlabs.io/app/settings/api-keys) |

Üçünün də pulsuz planı var. Limitləri tez-tez dəyişdiyi üçün burada yazılmış rəqəmə deyil,
provayderin öz qiymət səhifəsinə baxın. Praktik məsləhətlər:

- Pulsuz limitlər adətən **dəqiqə** və **gün** başınadır. Limitə çatsanız tətbiq bunu açıq deyir
  — bir az gözləyin və ya Ayarlardan daha yüngül model seçin.
- Ən çox token yeyən yerlər **hekayə** və **yapay zəka məşqi**dir. Hekayədə daha az söz və ya
  daha qısa uzunluq seçmək istifadəni xeyli azaldır.
- Məşqdəki **"Özüm yoxlayım"** düyməsi heç nə xərcləmir — müqayisəni yerli edir.

---

## 🌍 Yayına çıxarma

Tətbiq statik saytdır, ona görə istənilən statik server işə yarayır. Ən asanı
[Vercel](https://vercel.com).

### Vercel

1. Layihəni öz GitHub deponuza yükləyin.
2. Vercel-də **Add New… → Project** deyib həmin deponu idxal edin.
3. Vercel Vite-ı avtomatik tanıyır (quruluş `npm run build`, çıxış `dist`).
4. Yaymadan əvvəl **Environment Variables** bölməsini açın və `.env` faylınızdakı iki dəyəri
   əlavə edin: `VITE_SUPABASE_URL` və `VITE_SUPABASE_ANON_KEY`.
5. **Deploy**-a basın.

> [!TIP]
> Mühit dəyişənləri **quruluş anında** oxunur. Sonradan birini dəyişsəniz, təsir etməsi üçün
> yenidən yaymaq lazımdır.

Vercel-in pulsuz **Hobby** planı qeyri-kommersiya layihələr üçündür və ayda 100 GB data transferi
verir — şəxsi söz tətbiqinin işlədəcəyindən qat-qat çox.

### Digər serverlər

Statik fayl verə bilən hər yer olar: Netlify, Cloudflare Pages, GitHub Pages və ya öz nginx-iniz.
`npm run build` ilə qurub `dist/` qovluğunu verin. Naməlum yolların `index.html`-ə düşməsini
təmin edin.

### Layihəni GitHub-a yükləmək

Kodu fork etmək əvəzinə ZIP kimi endirmisinizsə, heç terminal işlətmədən də yayımlaya bilərsiniz:

1. **[github.com/new](https://github.com/new)** ünvanına keçin (əvvəlcə daxil olun).
2. **Repository name:** `WortSchatz`. **Public** və ya **Private** seçin — hər ikisi Vercel ilə
   işləyir. Heç bir qutunu işarələməyin (README və ya .gitignore **əlavə etməyin**; layihədə
   artıq var).
3. **Create repository**-ə basın.
4. Açılan səhifədə **uploading an existing file** linkinə klikləyin.
5. Kompüterinizdəki layihə qovluğunu açın və içindəki hər şeyi seçin — qovluqları (`src`,
   `public`, `supabase`, `scripts`, `docs`) *və* tək faylları (`package.json`,
   `index.html`, `README.md`, …). Hamısını brauzer pəncərəsinə sürüyün.
6. Bütün fayllar siyahıda görünənə qədər gözləyin, `ilk yükləmə` kimi qısa mesaj yazın və
   **Commit changes**-ə basın.

> [!CAUTION]
> Veb yükləyici **`.gitignore`-u nəzərə almır**. Sürüməzdən əvvəl qovluqda `.env`,
> `node_modules` və ya `dist` **olmadığına** əmin olun. Varsa əvvəlcə silin və ya köçürün —
> bura yüklənən `.env` baza açarınızı bütün internetə açar.

README-niz deponun ana səhifəsində avtomatik görünür; aktivləşdirmək lazım deyil. GitHub ən üst
qovluqdakı `README.md` faylını həmişə özü göstərir.

---

## 📊 Pulsuz plan limitləri və onların içində qalmaq

**Supabase Free** (Supabase-in qiymət səhifəsindən yoxlanılıb):

| Resurs | Pulsuz plan |
|--------|-------------|
| Baza ölçüsü | 500 MB |
| Çıxan trafik (egress) | Ayda 5 GB |
| Aylıq aktiv istifadəçi | 50.000 |
| API sorğusu | Limitsiz |
| Fayl saxlama | 1 GB |
| Aktiv layihə | 2 |

> [!WARNING]
> **Pulsuz layihələr bir həftə hərəkətsiz qalanda dayandırılır.** Tətbiqi bir həftə
> işlətməsəniz, layihə dayandırılır və siz Supabase panelindən bərpa edənə qədər tətbiq
> açılmır. Heç bir məlumat itmir — amma tətbiqi gündəlik işlədirsinizsə, müntəzəm açın və ya
> planı yüksəldin.

Praktikada bu limitləri aşmaq çox çətindir:

- ~1.200 sözlük lüğət bazada **1 MB-dan** xeyli azdır.
- Tətbiq söz siyahısının yaddaşda **tək ortaq nüsxəsini** saxlayır və Realtime ilə yeniləyir;
  tab dəyişmək yenidən yükləmə etmir. ~1.200 sözün tam siyahısı sıxılmış halda təxminən
  **140 KB**-dır; yəni 5 GB-a yaxınlaşmaq üçün minlərlə tam yükləmə lazımdır.
- Günlük statistika gündə bir kiçik sətirdir — bir illik istifadə bir neçə on kilobayt edir.
  Silməyin: çalışma seriyası bu qeydlər üzərindən geriyə doğru hesablanır.

---

## 🔐 Təhlükəsizlik qeydləri

- **Hər cədvəldə Row Level Security aktivdir.** Çıxış etmiş sorğu heç nə oxuya bilmir; girmiş
  sorğu yalnız öz sətirlərini görür. Bunu interfeys yox, Postgres məcbur edir.
- **Publishable / `anon` açarı onsuz da açıqdır.** İstifadəçini yox, tətbiqi tanıdır. Təkbaşına
  heç kimin məlumatına giriş vermir.
- **Secret / `service_role` açarını bu layihəyə əsla qoymayın.** O, qaydaları tamamilə keçir.
  Ona ehtiyacı olan işlər server tərəfində olmalıdır; bu layihədə server tərəfi yoxdur.
- **Yapay zəka açarları brauzerdə qalır.** İstifadəçinin öz kompüterindəki yerli yaddaşa yazılır
  və yalnız həmin provayderin API-sinə göndərilir. Depoda və ya quruluşda yer almır.
- **`.env` git tərəfindən nəzərə alınmır**, `.env.example` yalnız nümunə dəyərlər saxlayır.
- Bu layihəni fork edib yayımlasanız, həqiqi `.env` faylını səhvən yükləmədiyinizə əmin olun.
  GitHub-ın veb interfeysindən fayl yükləmək **`.gitignore`-u nəzərə almır** — yalnız həqiqətən
  yoxladığınız faylları yükləyin.

---

## 🗓️ Bilinən davranış

**Öyrənmə günü cihazınızın saatına görə işləyir.** Sözü təkrar edəndə tətbiq işlətdiyiniz cihazın
tarixini yazır. Əksər istifadəçi üçün istənilən davranış budur: gününüz yaşadığınız yerin gecə
yarısında dəyişir və heç bir ayar tələb olunmur.

Bunun əvəzi: eyni hesabı fərqli saat qurşaqlarındakı cihazlarda işlətsəniz və ya saat qurşağı
keçərək səyahət etsəniz, bir məşq qonşu günə düşüb seriyaya qısa müddət təsir edə bilər.
Sözləriniz və təkrar cədvəliniz təsirlənmir, yalnız günlük sayğac. Gün sərhədini istifadəçi
başına ayarlana bilən etmək yol xəritəsindədir.

---

## 🌐 Çoxdilli interfeys

İnterfeys **Türkçe, Azərbaycanca və Almanca** gəlir; üst zolaqdan istənilən an dəyişilir və
seçiminiz yadda qalır.

Üç şey qəsdən interfeys dilindən **ayrıdır**, çünki bunlar məzmundur, qabıq deyil:

- **yeni sözün mənasının** yazıldığı dil (Türkçe / Azərbaycanca / English),
- **hekayə tərcüməsinin** dili (Türkçe / Azərbaycanca / English),
- **söhbət asistanının cavab verdiyi** dil.

Söz mənası üçün Almanca təklif olunmur — Alman sözünün Almanca tərifi orada işə yaramır.
Asistanda isə təklif olunur, tam dalma istəyənlər üçün.

### Yeni dil əlavə etmək

1. `src/i18n/az.js` faylını `src/i18n/<kod>.js` kimi kopyalayıb dəyərləri tərcümə edin.
2. `src/i18n/index.jsx` içində tanıdın (`DILLER` və `SOZLUKLER`).
3. Yoxlayıcını işlədin:

```bash
node scripts/dil-yoxla.cjs
```

Bir sözlükdə əskik olan, kodda işlənib sözlükdə olmayan və ya təyin edilib heç işlənməyən
açarları bildirir. Üçü də təmiz olmalıdır.

---

## 🧩 Layihə quruluşu

```
src/
├── components/     Hər ekran üçün bir komponent + CSS cütü
├── i18n/           Dil sözlükləri (düz açar → mətn) və provayder
├── lib/
│   ├── aiClient.js   Ortaq Gemini/Groq qatı: JSON rejimi, xəta tərcüməsi
│   ├── aiTasks.js    Hansı yapay zəka işini hansı provayder/model görür
│   ├── apiKeys.js    İstifadəçi açarları üçün təhlükəsiz yerli yaddaş
│   ├── db.js         Supabase sorğuları və yazma əməliyyatları
│   └── store.js      Ortaq söz keşi + Realtime abunəliyi
└── utils/          SRS alqoritmi, axtarış, ixrac, səs, promptlar

supabase/migrations/   Sxemin hamısını quran tək SQL faylı
scripts/dil-yoxla.cjs  Tərcümə tamlığı yoxlayıcısı
```

---

## 🗺️ Yol xəritəsi

- [ ] İdarə paneli: tətbiq daxilindən istifadəçi idarəsi və qeydiyyat aç/bağla açarı
      (gizli açarın brauzerə çatmaması üçün server tərəfi komponent lazımdır)
- [ ] Gün sərhədi üçün istifadəçi başına saat qurşağı ayarı
- [ ] Daha çox interfeys dili
- [ ] CSV / Anki idxalı

---

## 📄 Lisenziya

[MIT](LICENSE) — istədiyinizi edin, zəmanət verilmir.
