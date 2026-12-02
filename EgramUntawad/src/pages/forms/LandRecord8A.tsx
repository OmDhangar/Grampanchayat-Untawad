import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiClient } from "@/lib/api";
import useTranslation from "@/lib/useTranslation";
import { toast } from "sonner";

const LandRecord8A = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    ownersName: "",
    village: "",
    whatsappNumber: "",
    email: "",
    taluka: "",
    district: "",
    accountNumber: "",
    utrNumber: "",
  });
  const [paymentReceipt, setPaymentReceipt] = useState<File | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error(t("forms.land.loginRequired"));
      navigate(`/login?redirect=${encodeURIComponent("/apply/land-record-8a")}`);
      return;
    }

    if (!paymentReceipt) {
      toast.error(t("forms.land.paymentRequired"));
      return;
    }
    setIsLoading(true);
    try {
      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value) formDataToSend.append(key, value);
      });
      formDataToSend.append("paymentReceipt", paymentReceipt);
      await apiClient.post("/applications/land-record-8a", formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success(t("forms.land.success"));
      navigate("/dashboard");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to submit application");
    } finally {
      setIsLoading(false);
    }
  };

  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle>{t("forms.land.title")}</CardTitle>
            <CardDescription>{t("forms.land.description")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="ownersName">{t("forms.land.labels.ownersName")}</Label>
                  <Input id="ownersName" name="ownersName" value={formData.ownersName} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="village">{t("forms.land.labels.village")}</Label>
                  <Input id="village" name="village" value={formData.village} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="taluka">{t("forms.land.labels.taluka")}</Label>
                  <Input id="taluka" name="taluka" value={formData.taluka} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="district">{t("forms.land.labels.district")}</Label>
                  <Input id="district" name="district" value={formData.district} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="accountNumber">{t("forms.land.labels.accountNumber")}</Label>
                  <Input id="accountNumber" name="accountNumber" value={formData.accountNumber} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="whatsappNumber">{t("forms.land.labels.whatsappNumber")}</Label>
                  <Input id="whatsappNumber" name="whatsappNumber" type="tel" maxLength={10} value={formData.whatsappNumber} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">{t("forms.land.labels.email")}</Label>
                  <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="utrNumber">{t("forms.land.labels.utrNumber")}</Label>
                  <Input id="utrNumber" name="utrNumber" value={formData.utrNumber} onChange={handleChange} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="paymentReceipt">{t("forms.land.labels.paymentReceipt")}</Label>
                <Input id="paymentReceipt" type="file" accept="image/*" onChange={(e) => setPaymentReceipt(e.target.files?.[0] || null)} required />
              </div>
              <div className="flex gap-4">
                <Button type="submit" disabled={isLoading} className="flex-1">{isLoading ? t("forms.land.submitting") : t("forms.land.submit")}</Button>
                <Button type="button" variant="outline" onClick={() => navigate("/apply")}>{t("forms.land.cancel")}</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
};

export default LandRecord8A;

