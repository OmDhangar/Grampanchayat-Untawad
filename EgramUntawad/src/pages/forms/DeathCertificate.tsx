import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiClient } from "@/lib/api";
import { toast } from "sonner";
import useTranslation from "@/lib/useTranslation";

const DeathCertificate = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    financialYear: "",
    nameOfDeceased: "",
    aadhaarNumber: "",
    address: "",
    dateOfDeath: "",
    causeOfDeath: "",
    applicantFullNameEnglish: "",
    whatsappNumber: "",
    email: "",
    utrNumber: "",
  });
  const [paymentReceipt, setPaymentReceipt] = useState<File | null>(null);
  const [documents, setDocuments] = useState<File[]>([]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error(t("forms.death.loginRequired"));
      navigate(`/login?redirect=${encodeURIComponent("/apply/death-certificate")}`);
      return;
    }

    if (!paymentReceipt) {
      toast.error(t("forms.death.paymentRequired"));
      return;
    }
    setIsLoading(true);
    try {
      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value) formDataToSend.append(key, value as any);
      });
      formDataToSend.append("paymentReceipt", paymentReceipt as File);
      documents.forEach((doc) => formDataToSend.append("documents", doc));
      await apiClient.post("/applications/death-certificate", formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success(t("forms.death.success"));
      navigate("/dashboard");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to submit application");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle>{t("forms.death.title")}</CardTitle>
            <CardDescription>{t("forms.death.description")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="financialYear">{t("forms.death.labels.financialYear")}</Label>
                  <Input id="financialYear" name="financialYear" value={formData.financialYear} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nameOfDeceased">{t("forms.death.labels.nameOfDeceased")}</Label>
                  <Input id="nameOfDeceased" name="nameOfDeceased" value={formData.nameOfDeceased} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="aadhaarNumber">{t("forms.death.labels.aadhaarNumber")}</Label>
                  <Input id="aadhaarNumber" name="aadhaarNumber" maxLength={12} value={formData.aadhaarNumber} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dateOfDeath">{t("forms.death.labels.dateOfDeath")}</Label>
                  <Input id="dateOfDeath" name="dateOfDeath" placeholder="dd-mm-yyyy" value={formData.dateOfDeath} onChange={handleChange} required />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">{t("forms.death.labels.address")}</Label>
                  <Textarea id="address" name="address" value={formData.address} onChange={handleChange} required />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="causeOfDeath">{t("forms.death.labels.causeOfDeath")}</Label>
                  <Textarea id="causeOfDeath" name="causeOfDeath" value={formData.causeOfDeath} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="applicantFullNameEnglish">{t("forms.death.labels.applicantFullNameEnglish")}</Label>
                  <Input id="applicantFullNameEnglish" name="applicantFullNameEnglish" value={formData.applicantFullNameEnglish} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="whatsappNumber">{t("forms.death.labels.whatsappNumber")}</Label>
                  <Input id="whatsappNumber" name="whatsappNumber" type="tel" maxLength={10} value={formData.whatsappNumber} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">{t("forms.death.labels.email")}</Label>
                  <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="utrNumber">{t("forms.death.labels.utrNumber")}</Label>
                  <Input id="utrNumber" name="utrNumber" value={formData.utrNumber} onChange={handleChange} required />
                </div>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="paymentReceipt">{t("forms.death.labels.paymentReceipt")}</Label>
                  <Input id="paymentReceipt" type="file" accept="image/*" onChange={(e) => setPaymentReceipt(e.target.files?.[0] || null)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="documents">{t("forms.death.labels.documents")}</Label>
                  <Input id="documents" type="file" multiple onChange={(e) => setDocuments(Array.from(e.target.files || []))} />
                </div>
              </div>
              <div className="flex gap-4">
                <Button type="submit" disabled={isLoading} className="flex-1">{isLoading ? t("forms.death.submitting") : t("forms.death.submit")}</Button>
                <Button type="button" variant="outline" onClick={() => navigate("/apply")}>{t("forms.death.cancel")}</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
};

export default DeathCertificate;