import { useState } from "react";
import { useParams } from "wouter";
import { Lock, MapPin, Monitor, Clock, ShieldAlert, Wifi, RefreshCw } from "lucide-react";
import { useGetTracking, useUnlockTracking, getGetTrackingQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import type { TrackingFullData } from "@workspace/api-client-react";

export default function ResultsPage() {
  const params = useParams();
  const id = params.id as string;
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: publicInfo, isLoading, refetch } = useGetTracking(id, { 
    query: { enabled: !!id, queryKey: getGetTrackingQueryKey(id) } 
  });
  
  const unlockTracking = useUnlockTracking();
  
  const [password, setPassword] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [fullData, setFullData] = useState<TrackingFullData | null>(null);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || attempts >= 5) return;
    
    unlockTracking.mutate({ id, data: { password } }, {
      onSuccess: (data) => {
        setIsUnlocked(true);
        setFullData(data);
        toast({ title: "Akses Diberikan", description: "Dekripsi data berhasil." });
      },
      onError: () => {
        setAttempts(prev => prev + 1);
        toast({ 
          title: "Akses Ditolak", 
          description: `Kunci dekripsi tidak valid. Sisa percobaan: ${4 - attempts}`, 
          variant: "destructive" 
        });
      }
    });
  };

  const handleRefresh = () => {
    refetch();
    if (isUnlocked && password) {
      unlockTracking.mutate({ id, data: { password } }, {
        onSuccess: (data) => setFullData(data)
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] w-full flex items-center justify-center p-4 bg-background dark">
        <div className="flex flex-col items-center gap-4 text-primary font-mono">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          MENGAKSES BERKAS...
        </div>
      </div>
    );
  }

  if (!publicInfo) {
    return (
      <div className="min-h-[100dvh] w-full flex items-center justify-center p-4 bg-background dark">
        <Card className="max-w-md w-full border-destructive/50 bg-destructive/10">
          <CardHeader>
            <CardTitle className="text-destructive flex items-center gap-2">
              <ShieldAlert className="w-5 h-5" /> Data Tidak Ditemukan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground font-mono">Sesi pelacakan ini tidak ada atau telah dihapus dari sistem.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isLockedOut = attempts >= 5;

  return (
    <div className="min-h-[100dvh] w-full flex justify-center p-4 md:p-8 bg-background dark">
      <div className="w-full max-w-3xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-6">
          <div>
            <h1 className="text-2xl font-mono font-bold tracking-tight text-foreground flex items-center gap-3">
              Laporan Analisis <Badge variant="outline" className="font-mono text-xs text-primary border-primary/30">ID: {id.substring(0,8)}</Badge>
            </h1>
            <p className="text-muted-foreground text-sm font-mono mt-1">Dibuat: {new Date(publicInfo.created_at).toLocaleString('id-ID')}</p>
          </div>
          <Button variant="outline" size="sm" onClick={handleRefresh} className="font-mono gap-2 shrink-0">
            <RefreshCw className="w-4 h-4" /> REFRESH
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-border bg-card/50">
            <CardContent className="p-4 flex flex-col justify-center items-center text-center space-y-2 h-full">
              <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Status Tautan</div>
              {publicInfo.status_link === 'sudah_dibuka' ? (
                <Badge className="bg-green-500/20 text-green-500 hover:bg-green-500/30 font-mono">TERBUKA</Badge>
              ) : (
                <Badge className="bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30 font-mono">MENUNGGU</Badge>
              )}
            </CardContent>
          </Card>
          
          <Card className="border-border bg-card/50">
            <CardContent className="p-4 flex flex-col justify-center items-center text-center space-y-2 h-full">
              <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Status Lokasi</div>
              {publicInfo.status_lokasi === 'didapat' && <Badge className="bg-green-500/20 text-green-500 hover:bg-green-500/30 font-mono">DIDAPATKAN</Badge>}
              {publicInfo.status_lokasi === 'manual' && <Badge className="bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 font-mono">MANUAL</Badge>}
              {publicInfo.status_lokasi === 'ditolak' && <Badge className="bg-red-500/20 text-red-500 hover:bg-red-500/30 font-mono">DITOLAK</Badge>}
              {publicInfo.status_lokasi === 'diminta' && <Badge className="bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30 font-mono">DIMINTA</Badge>}
              {publicInfo.status_lokasi === 'belum' && <Badge className="bg-muted text-muted-foreground hover:bg-muted font-mono">BELUM</Badge>}
            </CardContent>
          </Card>
          
          <Card className="border-border bg-card/50">
            <CardContent className="p-4 flex flex-col justify-center items-center text-center space-y-2 h-full">
              <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Total Hit</div>
              <div className="text-2xl font-mono font-bold text-primary">{publicInfo.hit_count}</div>
            </CardContent>
          </Card>
        </div>

        <div className="relative rounded-lg border border-border overflow-hidden bg-card/30">
          
          {!isUnlocked && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 backdrop-blur-md bg-background/80">
              <Card className="w-full max-w-sm border-primary/30 bg-background/95 shadow-2xl">
                <CardHeader>
                  <CardTitle className="font-mono text-center flex justify-center items-center gap-2">
                    <Lock className="w-5 h-5 text-primary" /> Data Terenkripsi
                  </CardTitle>
                  <CardDescription className="text-center font-mono text-xs">
                    Silakan masukkan kunci dekripsi untuk melihat informasi intelijen lengkap.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleUnlock} className="space-y-4">
                    <Input
                      type="password"
                      placeholder="Masukkan Password..."
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isLockedOut || unlockTracking.isPending}
                      className="font-mono text-center tracking-widest bg-muted/50 border-border"
                    />
                    <Button 
                      type="submit" 
                      className="w-full font-mono" 
                      disabled={!password || isLockedOut || unlockTracking.isPending}
                    >
                      {unlockTracking.isPending ? "Mendekripsi..." : "DEKRIPSI DATA"}
                    </Button>
                    
                    {isLockedOut && (
                      <p className="text-xs text-destructive text-center font-mono mt-2">
                        Sistem Terkunci. Batas percobaan terlampaui.
                      </p>
                    )}
                  </form>
                </CardContent>
              </Card>
            </div>
          )}

          <div className={`p-6 space-y-8 ${!isUnlocked ? 'opacity-20 blur-sm pointer-events-none select-none' : ''}`}>
            <div>
              <h3 className="text-sm font-mono text-muted-foreground mb-4 uppercase tracking-wider border-b border-border/50 pb-2">Data Identitas Target</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="text-xs text-muted-foreground font-mono mb-1">Nomor Target</div>
                  <div className="font-mono text-lg">{fullData?.nomor_target || publicInfo.nomor_target}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground font-mono mb-1">Waktu Klik Pertama</div>
                  <div className="font-mono flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" />
                    {fullData?.waktu_klik ? new Date(fullData.waktu_klik).toLocaleString('id-ID') : '-'}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-mono text-muted-foreground mb-4 uppercase tracking-wider border-b border-border/50 pb-2">Informasi Jaringan & Perangkat</h3>
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <div className="text-xs text-muted-foreground font-mono mb-1">Alamat IP Publik</div>
                  <div className="font-mono text-lg flex items-center gap-2 text-primary">
                    <Wifi className="w-5 h-5" />
                    {fullData?.ip_address || '-'}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground font-mono mb-1">User Agent (Perangkat)</div>
                  <div className="font-mono text-sm bg-muted/30 p-3 rounded border border-border break-all">
                    {fullData?.user_agent || '-'}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-mono text-muted-foreground mb-4 uppercase tracking-wider border-b border-border/50 pb-2">Data Geospasial</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="text-xs text-muted-foreground font-mono mb-1">Garis Lintang (Latitude)</div>
                  <div className="font-mono text-lg flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" />
                    {fullData?.latitude || '-'}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground font-mono mb-1">Garis Bujur (Longitude)</div>
                  <div className="font-mono text-lg flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" />
                    {fullData?.longitude || '-'}
                  </div>
                </div>
              </div>
              
              {fullData?.latitude && fullData?.longitude && (
                <div className="mt-4 pt-4 border-t border-border/30">
                  <a 
                    href={`https://www.google.com/maps?q=${fullData.latitude},${fullData.longitude}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 font-mono gap-2"
                  >
                    <MapPin className="w-4 h-4" />
                    Buka di Google Maps
                  </a>
                </div>
              )}
            </div>

          </div>
        </div>
        
      </div>
    </div>
  );
}