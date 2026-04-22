import { useState, useEffect, useCallback } from "react";
import { useParams, useLocation } from "wouter";
import { Brain, CheckCircle2, XCircle, MapPin, Save } from "lucide-react";
import { useUpdateLocation } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface Question {
  question: string;
  options: string[];
  answer: string;
}

const ALL_QUESTIONS: Question[] = [
  { question: "2 + 2 = ?", options: ["3", "4", "5", "6"], answer: "4" },
  { question: "5 × 3 = ?", options: ["12", "15", "18", "20"], answer: "15" },
  { question: "10 - 7 = ?", options: ["2", "3", "4", "5"], answer: "3" },
  { question: "8 ÷ 4 = ?", options: ["1", "2", "3", "4"], answer: "2" },
  { question: "6 + 9 = ?", options: ["13", "14", "15", "16"], answer: "15" },
  { question: "Huruf kapital dari kata 'apel'?", options: ["Apel", "APEL", "apEL", "aPel"], answer: "APEL" },
  { question: "Berapa sisi segitiga?", options: ["2", "3", "4", "5"], answer: "3" },
  { question: "7 × 7 = ?", options: ["42", "48", "49", "50"], answer: "49" },
  { question: "100 ÷ 5 = ?", options: ["15", "20", "25", "30"], answer: "20" },
  { question: "12 + 13 = ?", options: ["23", "24", "25", "26"], answer: "25" },
  { question: "Ibu kota Indonesia?", options: ["Surabaya", "Bandung", "Jakarta", "Medan"], answer: "Jakarta" },
  { question: "3² = ?", options: ["6", "9", "12", "15"], answer: "9" },
  { question: "15 - 8 = ?", options: ["6", "7", "8", "9"], answer: "7" },
  { question: "4 × 6 = ?", options: ["20", "22", "24", "26"], answer: "24" },
  { question: "50 ÷ 10 = ?", options: ["4", "5", "6", "7"], answer: "5" },
  { question: "Warna pelangi ada berapa?", options: ["5", "6", "7", "8"], answer: "7" },
  { question: "20 + 35 = ?", options: ["50", "55", "60", "65"], answer: "55" },
  { question: "9 × 8 = ?", options: ["63", "70", "72", "80"], answer: "72" },
  { question: "Planet terdekat dari Matahari?", options: ["Venus", "Bumi", "Mars", "Merkurius"], answer: "Merkurius" },
  { question: "45 ÷ 9 = ?", options: ["4", "5", "6", "7"], answer: "5" },
  { question: "11 × 11 = ?", options: ["111", "121", "131", "141"], answer: "121" },
  { question: "Berapa kaki kucing?", options: ["2", "4", "6", "8"], answer: "4" },
  { question: "25 + 75 = ?", options: ["90", "95", "100", "105"], answer: "100" },
  { question: "Hasil dari 2⁵?", options: ["10", "16", "32", "64"], answer: "32" },
  { question: "60 menit = berapa jam?", options: ["0.5", "1", "1.5", "2"], answer: "1" },
  { question: "Satu lusin = berapa?", options: ["10", "12", "14", "16"], answer: "12" },
  { question: "√64 = ?", options: ["6", "7", "8", "9"], answer: "8" },
  { question: "5! (5 faktorial) = ?", options: ["60", "100", "120", "150"], answer: "120" },
  { question: "Berapa sudut lancip? (derajat)", options: ["< 90", "= 90", "> 90", "= 180"], answer: "< 90" },
  { question: "Sinonim dari 'cepat'?", options: ["Lambat", "Pelan", "Lekas", "Santai"], answer: "Lekas" },
  { question: "1000 gram = berapa kg?", options: ["0.1", "1", "10", "100"], answer: "1" },
  { question: "Berapa hari dalam seminggu?", options: ["5", "6", "7", "8"], answer: "7" },
  { question: "13 × 4 = ?", options: ["48", "50", "52", "54"], answer: "52" },
  { question: "Jumlah bulan dalam setahun?", options: ["10", "11", "12", "13"], answer: "12" },
  { question: "Hasil dari 144 ÷ 12?", options: ["10", "11", "12", "13"], answer: "12" },
  { question: "H₂O adalah rumus kimia dari?", options: ["Garam", "Air", "Gula", "Minyak"], answer: "Air" },
  { question: "2/4 + 1/4 = ?", options: ["1/4", "2/4", "3/4", "4/4"], answer: "3/4" },
  { question: "Berapa sisi persegi panjang?", options: ["2", "3", "4", "6"], answer: "4" },
  { question: "30% dari 200 = ?", options: ["40", "50", "60", "70"], answer: "60" },
  { question: "Berapa jam dalam sehari?", options: ["12", "20", "24", "36"], answer: "24" },
  { question: "Lagu kebangsaan Indonesia?", options: ["Garuda Pancasila", "Indonesia Raya", "Bagimu Negeri", "Rayuan Pulau Kelapa"], answer: "Indonesia Raya" },
  { question: "99 + 1 = ?", options: ["99", "100", "101", "110"], answer: "100" },
  { question: "Berapa jumlah huruf vokal?", options: ["4", "5", "6", "7"], answer: "5" },
  { question: "500 × 2 = ?", options: ["500", "750", "1000", "1500"], answer: "1000" },
  { question: "Segitiga sama sisi memiliki sudut berapa derajat tiap sudutnya?", options: ["45", "60", "90", "120"], answer: "60" },
  { question: "18 ÷ 3 = ?", options: ["4", "5", "6", "7"], answer: "6" },
  { question: "Negara dengan penduduk terbanyak?", options: ["India", "China", "Amerika", "Brasil"], answer: "India" },
  { question: "Tahun berapa Indonesia merdeka?", options: ["1942", "1944", "1945", "1950"], answer: "1945" },
  { question: "Berapa nilai π (pi) kira-kira?", options: ["2.14", "3.14", "4.14", "5.14"], answer: "3.14" },
  { question: "Laut terluas di dunia?", options: ["Atlantik", "Hindia", "Arktik", "Pasifik"], answer: "Pasifik" },
  { question: "1 meter = berapa sentimeter?", options: ["10", "50", "100", "1000"], answer: "100" },
  { question: "Berapa sisi kubus?", options: ["4", "6", "8", "12"], answer: "6" },
  { question: "Gunung tertinggi di Indonesia?", options: ["Semeru", "Rinjani", "Puncak Jaya", "Kerinci"], answer: "Puncak Jaya" },
  { question: "Setengah dari 96?", options: ["42", "44", "46", "48"], answer: "48" },
  { question: "Sungai terpanjang di dunia?", options: ["Amazon", "Nil", "Yangtze", "Mississippi"], answer: "Nil" },
  { question: "14 × 5 = ?", options: ["60", "65", "70", "75"], answer: "70" },
  { question: "Berapa sudut siku-siku?", options: ["45°", "60°", "90°", "180°"], answer: "90°" },
  { question: "FPB dari 12 dan 18?", options: ["3", "6", "9", "12"], answer: "6" },
  { question: "KPK dari 4 dan 6?", options: ["8", "10", "12", "24"], answer: "12" },
  { question: "75% dari 80 = ?", options: ["50", "55", "60", "65"], answer: "60" },
  { question: "Apa nama ibu kota Jepang?", options: ["Seoul", "Beijing", "Tokyo", "Bangkok"], answer: "Tokyo" },
  { question: "Berapa kaki laba-laba?", options: ["4", "6", "8", "10"], answer: "8" },
  { question: "Nama planet terbesar di tata surya?", options: ["Saturnus", "Uranus", "Neptunus", "Jupiter"], answer: "Jupiter" },
  { question: "150 + 250 = ?", options: ["350", "400", "450", "500"], answer: "400" },
  { question: "Berapa jumlah pemain bola tiap tim?", options: ["9", "10", "11", "12"], answer: "11" },
  { question: "Bilangan prima antara 10-20?", options: ["11 dan 13", "11 dan 15", "13 dan 15", "11, 13, 17, 19"], answer: "11, 13, 17, 19" },
  { question: "5 + 5 × 5 = ?", options: ["30", "50", "25", "55"], answer: "30" },
  { question: "Berapa jumlah tulang rusuk manusia?", options: ["20", "22", "24", "26"], answer: "24" },
  { question: "Siapa penemu telepon?", options: ["Edison", "Newton", "Bell", "Tesla"], answer: "Bell" },
  { question: "4³ = ?", options: ["12", "32", "48", "64"], answer: "64" },
  { question: "Hasil 1000 - 375 = ?", options: ["525", "605", "625", "725"], answer: "625" },
  { question: "Gas yang kita hirup untuk bernapas?", options: ["CO₂", "N₂", "O₂", "H₂"], answer: "O₂" },
  { question: "Belanda menjajah Indonesia selama berapa tahun?", options: ["250", "300", "350", "400"], answer: "350" },
  { question: "Jarak dari Jakarta ke Surabaya kira-kira?", options: ["500 km", "700 km", "800 km", "1000 km"], answer: "700 km" },
  { question: "Satuan kecepatan dalam fisika?", options: ["Watt", "Joule", "m/s", "Newton"], answer: "m/s" },
  { question: "Rata-rata 10, 20, 30 = ?", options: ["15", "20", "25", "30"], answer: "20" },
  { question: "Benua terbesar?", options: ["Amerika", "Afrika", "Eropa", "Asia"], answer: "Asia" },
  { question: "Berapa sisi lingkaran?", options: ["0", "1", "2", "Tidak terbatas"], answer: "0" },
  { question: "300 ÷ 15 = ?", options: ["15", "20", "25", "30"], answer: "20" },
  { question: "Mata uang Jepang?", options: ["Won", "Yuan", "Yen", "Baht"], answer: "Yen" },
  { question: "Huruf terakhir alfabet?", options: ["X", "Y", "Z", "W"], answer: "Z" },
  { question: "Kata tanya yang menanyakan cara?", options: ["Apa", "Siapa", "Bagaimana", "Kapan"], answer: "Bagaimana" },
  { question: "Bilangan bulat negatif terbesar?", options: ["-3", "-2", "-1", "0"], answer: "-1" },
  { question: "1 kuintal = berapa kilogram?", options: ["10", "50", "100", "1000"], answer: "100" },
  { question: "55 + 45 = ?", options: ["90", "95", "100", "105"], answer: "100" },
  { question: "Simbol kimia emas?", options: ["Go", "Gd", "Au", "Ag"], answer: "Au" },
  { question: "Berapa detik dalam 1 menit?", options: ["30", "60", "90", "120"], answer: "60" },
  { question: "Luas persegi dengan sisi 7?", options: ["14", "28", "42", "49"], answer: "49" },
  { question: "Susunan genetik manusia?", options: ["RNA", "DNA", "ATP", "ADP"], answer: "DNA" },
  { question: "Hasil 256 ÷ 16 = ?", options: ["12", "14", "16", "18"], answer: "16" },
  { question: "Nama gunung berapi paling aktif di Indonesia?", options: ["Bromo", "Merapi", "Krakatau", "Semeru"], answer: "Merapi" },
  { question: "Kecepatan cahaya kira-kira?", options: ["100.000 km/s", "200.000 km/s", "300.000 km/s", "400.000 km/s"], answer: "300.000 km/s" },
  { question: "Berapa jumlah provinsi di Indonesia (2024)?", options: ["34", "36", "37", "38"], answer: "38" },
  { question: "Satuan energi dalam fisika?", options: ["Watt", "Newton", "Joule", "Ampere"], answer: "Joule" },
  { question: "Rumus luas segitiga?", options: ["p × l", "a × t", "½ × a × t", "2 × (p + l)"], answer: "½ × a × t" },
  { question: "Hukum gravitasi ditemukan oleh?", options: ["Einstein", "Galileo", "Newton", "Darwin"], answer: "Newton" },
  { question: "Nilai dari sin 90°?", options: ["0", "0.5", "1", "√2"], answer: "1" },
];

function getRandomQuestions(count: number): Question[] {
  const shuffled = [...ALL_QUESTIONS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export default function GamePage() {
  const params = useParams();
  const id = params.id as string;
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const updateLocation = useUpdateLocation();

  const [questions] = useState(() => getRandomQuestions(5));
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [gameState, setGameState] = useState<"playing" | "answered" | "finished">("playing");

  const [manualLat, setManualLat] = useState("");
  const [manualLng, setManualLng] = useState("");
  const [manualSaved, setManualSaved] = useState(false);

  const handleAnswer = (option: string) => {
    if (gameState !== "playing") return;
    setSelected(option);
    setGameState("answered");
    if (option === questions[current].answer) {
      setScore(s => s + 1);
    }
  };

  const handleNext = () => {
    if (current + 1 >= questions.length) {
      setGameState("finished");
    } else {
      setCurrent(c => c + 1);
      setSelected(null);
      setGameState("playing");
    }
  };

  const handleSaveManualLocation = () => {
    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);

    if (isNaN(lat) || isNaN(lng)) {
      toast({ title: "Input Tidak Valid", description: "Masukkan nilai latitude dan longitude yang benar.", variant: "destructive" });
      return;
    }
    if (lat < -90 || lat > 90) {
      toast({ title: "Latitude Tidak Valid", description: "Latitude harus antara -90 dan 90.", variant: "destructive" });
      return;
    }
    if (lng < -180 || lng > 180) {
      toast({ title: "Longitude Tidak Valid", description: "Longitude harus antara -180 dan 180.", variant: "destructive" });
      return;
    }

    updateLocation.mutate({
      id,
      data: { latitude: lat, longitude: lng, status_lokasi: "manual" }
    }, {
      onSuccess: () => {
        setManualSaved(true);
        toast({ title: "Lokasi Tersimpan", description: "Koordinat manual berhasil disimpan." });
      },
      onError: () => {
        toast({ title: "Gagal", description: "Tidak dapat menyimpan lokasi manual.", variant: "destructive" });
      }
    });
  };

  const progress = ((current) / questions.length) * 100;
  const q = questions[current];

  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center p-4 bg-zinc-50 dark:bg-zinc-950">
      <div className="w-full max-w-lg space-y-4">

        {gameState !== "finished" ? (
          <Card className="border-border shadow-xl">
            <CardHeader className="space-y-3 pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400">
                    <Brain className="w-4 h-4" />
                  </div>
                  <CardTitle className="text-base">Tes Kecerdasan Dasar</CardTitle>
                </div>
                <Badge variant="outline" className="font-mono text-xs">
                  {current + 1} / {questions.length}
                </Badge>
              </div>
              <Progress value={progress} className="h-1.5" />
            </CardHeader>

            <CardContent className="space-y-5">
              <div className="bg-muted/40 rounded-lg p-4 border border-border/50">
                <p className="text-center font-semibold text-lg leading-relaxed">{q.question}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {q.options.map((option) => {
                  let variant: "default" | "outline" | "secondary" = "outline";
                  let extraClass = "font-mono text-sm h-auto py-3";

                  if (gameState === "answered") {
                    if (option === q.answer) {
                      extraClass += " bg-green-500/20 text-green-600 border-green-500/50 dark:text-green-400";
                    } else if (option === selected && option !== q.answer) {
                      extraClass += " bg-red-500/20 text-red-600 border-red-500/50 dark:text-red-400";
                    }
                  }

                  return (
                    <Button
                      key={option}
                      variant={variant}
                      className={extraClass}
                      onClick={() => handleAnswer(option)}
                      disabled={gameState === "answered"}
                    >
                      {option}
                    </Button>
                  );
                })}
              </div>

              {gameState === "answered" && (
                <div className="space-y-2">
                  <div className={`flex items-center gap-2 p-3 rounded-lg text-sm font-mono ${selected === q.answer ? 'bg-green-500/10 text-green-600 dark:text-green-400' : 'bg-red-500/10 text-red-600 dark:text-red-400'}`}>
                    {selected === q.answer
                      ? <><CheckCircle2 className="w-4 h-4 shrink-0" /> Jawaban benar!</>
                      : <><XCircle className="w-4 h-4 shrink-0" /> Jawaban salah. Jawaban yang benar: <strong>{q.answer}</strong></>
                    }
                  </div>
                  <Button className="w-full font-mono" onClick={handleNext}>
                    {current + 1 >= questions.length ? "Lihat Hasil" : "Soal Berikutnya →"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card className="border-border shadow-xl">
            <CardContent className="p-8 text-center space-y-4">
              <div className="mx-auto w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400">
                <Brain className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold">Tes Selesai</h2>
              <p className="text-muted-foreground text-sm">
                Skor kamu: <span className="font-mono font-bold text-foreground text-lg">{score} / {questions.length}</span>
              </p>
              <div className="text-xs text-muted-foreground">
                {score === questions.length && "Sempurna! Kamu sangat cerdas."}
                {score >= 3 && score < questions.length && "Bagus! Kamu lulus dengan nilai baik."}
                {score < 3 && "Coba lagi lain kali untuk hasil yang lebih baik."}
              </div>
              <p className="text-xs text-muted-foreground pt-2">Terima kasih telah berpartisipasi. Halaman ini dapat ditutup.</p>
            </CardContent>
          </Card>
        )}

        <Card className="border-border/50 bg-card/30">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2 text-muted-foreground">
              <MapPin className="w-4 h-4" /> Input Lokasi Manual (Opsional)
            </CardTitle>
            <CardDescription className="text-xs">
              Masukkan koordinat GPS secara manual jika ingin mengganti data lokasi.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-mono text-muted-foreground">Latitude</Label>
                <Input
                  type="number"
                  placeholder="-6.2000"
                  value={manualLat}
                  onChange={(e) => setManualLat(e.target.value)}
                  step="any"
                  min="-90"
                  max="90"
                  className="font-mono text-sm h-9"
                  disabled={manualSaved || updateLocation.isPending}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-mono text-muted-foreground">Longitude</Label>
                <Input
                  type="number"
                  placeholder="106.8166"
                  value={manualLng}
                  onChange={(e) => setManualLng(e.target.value)}
                  step="any"
                  min="-180"
                  max="180"
                  className="font-mono text-sm h-9"
                  disabled={manualSaved || updateLocation.isPending}
                />
              </div>
            </div>
            <Button
              variant="outline"
              className="w-full font-mono text-xs gap-2 h-9"
              onClick={handleSaveManualLocation}
              disabled={!manualLat || !manualLng || manualSaved || updateLocation.isPending}
            >
              {updateLocation.isPending ? (
                <><div className="w-3 h-3 border border-foreground border-t-transparent rounded-full animate-spin" /> Menyimpan...</>
              ) : manualSaved ? (
                <><CheckCircle2 className="w-3 h-3 text-green-500" /> Lokasi Tersimpan</>
              ) : (
                <><Save className="w-3 h-3" /> Simpan Lokasi Manual</>
              )}
            </Button>
          </CardContent>
        </Card>

        <div className="text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Secure Gateway &nbsp;|&nbsp; Tes Kecerdasan
        </div>
      </div>
    </div>
  );
}
