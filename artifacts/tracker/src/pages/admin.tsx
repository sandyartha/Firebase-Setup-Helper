import { useState } from "react";
import { Copy, Check, TerminalSquare, ArrowRight, ShieldAlert, KeyRound, Settings } from "lucide-react";
import { Link } from "wouter";
import { useCreateTracking } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

export default function AdminPage() {
  const [targetNumber, setTargetNumber] = useState("");
  const createTracking = useCreateTracking();
  const { toast } = useToast();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCreate = () => {
    if (!targetNumber.trim()) {
      toast({ title: "Error", description: "Nomor target diperlukan", variant: "destructive" });
      return;
    }

    createTracking.mutate({ data: { nomor_target: targetNumber.trim() } }, {
      onSuccess: () => {
        toast({ title: "Berhasil", description: "Sesi tracking berhasil dibuat" });
        setTargetNumber("");
      },
      onError: () => {
        toast({ title: "Error", description: "Gagal membuat sesi tracking", variant: "destructive" });
      }
    });
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast({ title: "Tersalin", description: "Teks telah disalin ke clipboard" });
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center p-4 bg-background dark">
      <div className="w-full max-w-lg space-y-6">

        <div className="flex flex-col items-center justify-center space-y-2 mb-8">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center border border-primary/20 shadow-[0_0_15px_rgba(0,240,255,0.1)]">
            <Settings className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-2xl font-mono font-bold tracking-tight text-foreground">Admin Panel</h1>
          <Badge variant="outline" className="font-mono text-xs text-primary border-primary/30">RESTRICTED ACCESS</Badge>
        </div>

        <Card className="border-border bg-card/50 backdrop-blur-sm shadow-2xl">
          <CardHeader>
            <CardTitle className="font-mono text-lg">Buat Sesi Tracking Baru</CardTitle>
            <CardDescription className="font-mono text-xs">
              Password hanya ditampilkan sekali dan disimpan sebagai hash. Simpan baik-baik.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="target" className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Nomor Target / Identifikasi</Label>
              <Input
                id="target"
                placeholder="Contoh: 08123456789"
                value={targetNumber}
                onChange={(e) => setTargetNumber(e.target.value)}
                className="font-mono bg-background/50 border-border focus-visible:ring-primary focus-visible:border-primary transition-all"
                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              />
            </div>

            <Button
              className="w-full font-mono font-bold tracking-wider group"
              onClick={handleCreate}
              disabled={createTracking.isPending || !targetNumber.trim()}
            >
              {createTracking.isPending ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-background border-t-transparent rounded-full animate-spin" />
                  MENGHASILKAN TAUTAN...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  BUAT TAUTAN PELACAKAN
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              )}
            </Button>
          </CardContent>

          {createTracking.data && (
            <CardFooter className="flex-col gap-4 border-t border-border pt-6 mt-2">
              <div className="w-full flex items-center gap-2 px-3 py-2 bg-primary/5 border border-primary/20 rounded text-sm text-primary font-mono">
                <Check className="w-4 h-4" />
                Sesi #{createTracking.data.id.substring(0, 8)} berhasil dibuat
              </div>

              <div className="w-full space-y-3">
                <div className="space-y-1.5">
                  <Label className="font-mono text-[10px] uppercase text-muted-foreground">Tautan Target (Kirim ke target)</Label>
                  <div className="flex gap-2">
                    <Input
                      readOnly
                      value={`${window.location.origin}/t/${createTracking.data.id}`}
                      className="font-mono text-xs bg-background/50"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleCopy(`${window.location.origin}/t/${createTracking.data.id}`, 'target')}
                    >
                      {copiedId === 'target' ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="font-mono text-[10px] uppercase text-muted-foreground">Tautan Hasil (Untuk Anda)</Label>
                  <div className="flex gap-2">
                    <Input
                      readOnly
                      value={`${window.location.origin}/view/${createTracking.data.id}`}
                      className="font-mono text-xs bg-background/50"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleCopy(`${window.location.origin}/view/${createTracking.data.id}`, 'view')}
                    >
                      {copiedId === 'view' ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
                    </Button>
                    <Button variant="default" size="icon" asChild className="shrink-0">
                      <Link href={`/view/${createTracking.data.id}`}>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </Button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="font-mono text-[10px] uppercase text-muted-foreground flex items-center gap-1">
                    <KeyRound className="w-3 h-3 text-yellow-500" />
                    <span className="text-yellow-500">Password (Hanya Tampil Sekali! Simpan Sekarang)</span>
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      readOnly
                      value={createTracking.data.password}
                      className="font-mono text-sm font-bold text-yellow-400 bg-yellow-500/10 border-yellow-500/30"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      className="border-yellow-500/30 hover:bg-yellow-500/10"
                      onClick={() => handleCopy(createTracking.data.password, 'pwd')}
                    >
                      {copiedId === 'pwd' ? <Check className="w-4 h-4 text-yellow-400" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                  <p className="text-[10px] font-mono text-yellow-500/70">
                    Password disimpan sebagai hash. Setelah halaman ini ditutup, password tidak bisa dipulihkan.
                  </p>
                </div>
              </div>
            </CardFooter>
          )}
        </Card>

        <div className="text-center flex items-center justify-center gap-4">
          <Link href="/">
            <span className="text-[10px] font-mono text-muted-foreground hover:text-primary cursor-pointer transition-colors flex items-center gap-1">
              <TerminalSquare className="w-3 h-3" /> Kembali ke Home
            </span>
          </Link>
          <span className="text-muted-foreground/30 text-[10px]">|</span>
          <p className="text-[10px] font-mono text-muted-foreground flex items-center gap-1">
            <ShieldAlert className="w-3 h-3" />
            Gunakan untuk tujuan yang sah saja.
          </p>
        </div>
      </div>
    </div>
  );
}
