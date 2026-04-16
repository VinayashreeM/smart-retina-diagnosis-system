import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import {
  Card, CardContent, CardDescription,
  CardHeader, CardTitle
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Globe, Bell, Shield, Server, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";


// -------------------------------
// 🌐 TRANSLATIONS (SIMPLE & CLEAR)
// -------------------------------
const translations = {
  en: {
    title: "Settings",
    subtitle: "Manage your account and application preferences",
    language: "Language & Localization",
    notifications: "Notifications",
    deployment: "Deployment Mode",
    privacy: "Privacy & Data",
    preview: "Language Preview Panel",
  },
  hi: {
    title: "सेटिंग्स",
    subtitle: "अपने खाते और एप्लिकेशन प्राथमिकताएँ प्रबंधित करें",
    language: "भाषा और स्थानीयकरण",
    notifications: "सूचनाएं",
    deployment: "परिनियोजन मोड",
    privacy: "गोपनीयता और डेटा",
    preview: "भाषा पूर्वावलोकन पैनल",
  },
  kn: {
    title: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
    subtitle: "ನಿಮ್ಮ ಖಾತೆ ಮತ್ತು ಅಪ್ಲಿಕೇಶನ್ ಆದ್ಯತೆಗಳನ್ನು ನಿರ್ವಹಿಸಿ",
    language: "ಭಾಷೆ ಮತ್ತು ಸ್ಥಳೀಕರಣ",
    notifications: "ಅಧಿಸೂಚನೆಗಳು",
    deployment: "ಡಿಪ್ಲಾಯ್‌ಮೆಂಟ್ ಮೋಡ್",
    privacy: "ಗೌಪ್ಯತೆ ಮತ್ತು ಡೇಟಾ",
    preview: "ಭಾಷೆ ಪೂರ್ವಾವಲೋಕನ ಪ್ಯಾನೆಲ್",
  }
};

export default function Settings() {
  const [settings, setSettings] = useState({
    language: "en",
    emailNotifications: true,
    smsNotifications: false,
    deploymentMode: "cloud",
  });

  const { toast } = useToast();

  // pick translation
  const t = translations[settings.language] || translations.en;

  // -------------------------------
  // Fetch Settings
  // -------------------------------
  useEffect(() => {
    fetch("http://127.0.0.1:5000/settings/get")
      .then(res => res.json())
      .then(data => setSettings(data));
  }, []);

  // -------------------------------
  // Save Settings
  // -------------------------------
  const handleSave = () => {
    fetch("http://127.0.0.1:5000/settings/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    }).then(() =>
      toast({
        title: "Saved",
        description: "Settings updated successfully",
      })
    );
  };

  // -------------------------------
  // Delete Data
  // -------------------------------
  const handleDeleteData = () => {
    fetch("http://127.0.0.1:5000/settings/reset-data", { method: "DELETE" })
      .then(() =>
        toast({
          title: "Deleted",
          description: "All prediction data removed",
        })
      );
  };

  return (
    <DashboardLayout>
      <div className="p-6 max-w-4xl mx-auto space-y-6">

        {/* HEADER */}
        <div>
          <h1 className="text-3xl font-bold mb-2">{t.title}</h1>
          <p className="text-muted-foreground">{t.subtitle}</p>
        </div>

        {/* LANGUAGE */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary" />
              <CardTitle>{t.language}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <Label>Language</Label>
            <Select
              value={settings.language}
              onValueChange={(value) =>
                setSettings(prev => ({ ...prev, language: value }))
              }
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="hi">हिन्दी</SelectItem>
                <SelectItem value="kn">ಕನ್ನಡ</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* ⭐ LANGUAGE PREVIEW PANEL */}
        <Card className="border-primary bg-primary/5">
          <CardHeader>
            <CardTitle>{t.preview}</CardTitle>
            <CardDescription>
              This panel changes instantly based on language
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <p><b>{t.title}</b></p>
            <p>{t.subtitle}</p>
            <p>{t.notifications}</p>
            <p>{t.deployment}</p>
          </CardContent>
        </Card>

        {/* NOTIFICATIONS */}
        <Card>
          <CardHeader>
            <CardTitle>{t.notifications}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-between">
              <Label>Email Notifications</Label>
              <Switch
                checked={settings.emailNotifications}
                onCheckedChange={(v) =>
                  setSettings(prev => ({ ...prev, emailNotifications: v }))
                }
              />
            </div>

            <Separator />

            <div className="flex justify-between">
              <Label>SMS Notifications</Label>
              <Switch
                checked={settings.smsNotifications}
                onCheckedChange={(v) =>
                  setSettings(prev => ({ ...prev, smsNotifications: v }))
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* DEPLOYMENT */}
        <Card>
          <CardHeader>
            <CardTitle>{t.deployment}</CardTitle>
          </CardHeader>
          <CardContent>
            <Select
              value={settings.deploymentMode}
              onValueChange={(value) =>
                setSettings(prev => ({ ...prev, deploymentMode: value }))
              }
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="cloud">Cloud (AWS/GCP)</SelectItem>
                <SelectItem value="edge">Edge Device</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* PRIVACY */}
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">{t.privacy}</CardTitle>
          </CardHeader>
          <CardContent>
            <Button variant="destructive" onClick={handleDeleteData} className="w-full">
              <Trash2 className="mr-2 h-4 w-4" /> Delete All My Data
            </Button>
          </CardContent>
        </Card>

        {/* SAVE */}
        <div className="flex justify-end">
          <Button onClick={handleSave}>Save Changes</Button>
        </div>

      </div>
    </DashboardLayout>
  );
}
