import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useLanguage, translations } from "@/context/LanguageContext";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Activity, FileText, TrendingUp, Users } from "lucide-react";
import { motion } from "framer-motion";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const COLORS = {
  NORMAL: "hsl(var(--success))",
  CNV: "hsl(var(--destructive))",
  DME: "hsl(var(--warning))",
  DRUSEN: "hsl(var(--accent))",
  UNKNOWN: "hsl(var(--muted))",
};

export default function Dashboard() {
  
  const { language } = useLanguage();
  const t = translations[language];
  const [statsData, setStatsData] = useState(null);
  const [historyData, setHistoryData] = useState([]);
  const [barData, setBarData] = useState([]);
  const [loading, setLoading] = useState(true);
  const API_BASE = "http://127.0.0.1:5000";

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch(`${API_BASE}/stats`).then((r) => r.json()),
      fetch(`${API_BASE}/history`).then((r) => r.json()),
      fetch(`${API_BASE}/monthly-trends?months=6`).then((r) => r.json()),
    ])
      .then(([stats, history, monthly]) => {
        setStatsData(stats);
        // convert history timestamps to readable strings (safeguard)
        const normalizedHistory = (history || []).map((h) => ({
          ...h,
          timestamp: h.timestamp ? new Date(h.timestamp).toLocaleString() : "",
        }));
        setHistoryData(normalizedHistory);

        // monthly is array of {month, year, NORMAL, CNV, DME, DRUSEN, UNKNOWN}
        setBarData(
          (monthly || []).map((m) => ({
            name: `${m.month} ${m.year}`,
            NORMAL: m.NORMAL || 0,
            CNV: m.CNV || 0,
            DME: m.DME || 0,
            DRUSEN: m.DRUSEN || 0,
            UNKNOWN: m.UNKNOWN || 0,
          }))
        );
      })
      .catch((err) => {
        console.error("Dashboard load error:", err);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading && !statsData)
    return <p className="p-6">Loading dashboard — this may take a second...</p>;

  // dynamic stats for cards
  const dynamicStats = [
    {
      title: t.totalScans,
      value: statsData?.total || 0,
      change: "+12.3%",
      icon: Activity,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: t.cnvCases,
      value: statsData?.counts?.CNV || 0,
      change: "+5.1%",
      icon: Users,
      color: "text-destructive",
      bgColor: "bg-destructive/10",
    },
    {
      title: t.reportsGenerated,
      value: statsData?.total || 0,
      change: "+15.2%",
      icon: FileText,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      title: t.unknownPredictions,
      value: statsData?.counts?.UNKNOWN || 0,
      change: "+2.4%",
      icon: TrendingUp,
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
  ];

  const pieData = [
    { name: "NORMAL", value: statsData?.counts?.NORMAL || 0, color: COLORS.NORMAL },
    { name: "CNV", value: statsData?.counts?.CNV || 0, color: COLORS.CNV },
    { name: "DME", value: statsData?.counts?.DME || 0, color: COLORS.DME },
    { name: "DRUSEN", value: statsData?.counts?.DRUSEN || 0, color: COLORS.DRUSEN },
    { name: "UNKNOWN", value: statsData?.counts?.UNKNOWN || 0, color: COLORS.UNKNOWN },
  ];

  // compute total for pie center display
  const pieTotal = pieData.reduce((s, p) => s + p.value, 0);

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-1">{t.dashboard}</h1>
            <p className="text-muted-foreground">
             {t.dashboardSubtitle} Monitor retinal disease detection analytics and trends
            </p>
          </div>
          <div className="hidden md:flex gap-3">
            <button className="px-4 py-2 rounded-lg border border-border hover:bg-muted/50 transition">
              Refresh
            </button>
            <button className="px-4 py-2 rounded-lg bg-primary text-white hover:opacity-90 transition">
              New Report
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {dynamicStats.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: index * 0.06 }}
            >
              <Card className="shadow-sm hover:shadow-md transition-shadow">
                <CardHeader className="flex items-center justify-between pb-2">
                  <div>
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      {stat.title}
                    </CardTitle>
                    <div className="text-2xl font-bold mt-1">{stat.value}</div>
                  </div>
                  <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-success">{stat.change} since last month</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Pie */}
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle>{t.diseaseDistribution}</CardTitle>
                <CardDescription>Breakdown of detected conditions</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col md:flex-row items-center gap-4">
                <div style={{ width: 300, height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        innerRadius={50}
                        labelLine={false}
                        dataKey="value"
                        label={({ name, percent }) =>
                          percent > 0 ? `${name} ${(percent * 100).toFixed(0)}%` : ""
                        }
                      >
                        {pieData.map((entry, idx) => (
                          <Cell key={idx} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex-1">
                  <div className="text-lg font-semibold">Total scans</div>
                  <div className="text-3xl font-bold mt-2">{pieTotal}</div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {pieData.map((p) => (
                      <div key={p.name} className="flex items-center gap-3">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ background: p.color }}
                        />
                        <div>
                          <div className="text-sm font-medium">{p.name}</div>
                          <div className="text-xs text-muted-foreground">{p.value}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Bar Chart (Monthly Trends) */}
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle>{t.monthlyTrends}</CardTitle>
                <CardDescription>Detection trends over the last 6 months</CardDescription>
              </CardHeader>
              <CardContent>
                <div style={{ width: "100%", height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="NORMAL" fill={COLORS.NORMAL} />
                      <Bar dataKey="CNV" fill={COLORS.CNV} />
                      <Bar dataKey="DME" fill={COLORS.DME} />
                      <Bar dataKey="DRUSEN" fill={COLORS.DRUSEN} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-3 text-sm text-muted-foreground">
                  If you want stacked view, I can change the chart type to stacked bars.
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>{t.recentUploads}</CardTitle>
              <CardDescription>Latest retinal scans and predictions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {historyData.length === 0 ? (
                  <div className="text-muted-foreground">No recent uploads yet.</div>
                ) : (
                  historyData.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition"
                    >
                      <div className="flex-1">
                        <p className="font-medium">{item.original_filename || "Upload #" + (idx + 1)}</p>
                        <p className="text-sm text-muted-foreground">{item.timestamp}</p>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-medium">{item.prediction || "UNKNOWN"}</p>
                          <p className="text-sm text-muted-foreground">{item.confidence ? `${item.confidence}%` : ""}</p>
                        </div>

                        <div
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            item.prediction === "NORMAL"
                              ? "bg-success/10 text-success"
                              : item.prediction === "UNKNOWN"
                              ? "bg-warning/10 text-warning"
                              : "bg-destructive/10 text-destructive"
                          }`}
                        >
                          {item.prediction === "NORMAL"
                            ? "Low Risk"
                            : item.prediction === "UNKNOWN"
                            ? "Uncertain"
                            : "High Risk"}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}


