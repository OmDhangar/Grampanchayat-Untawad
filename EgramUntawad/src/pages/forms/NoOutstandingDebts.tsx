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

const NoOutstandingDebts = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    financialYear: "",
    propertyOwnerName: "",
    aadhaarCardNumber: "",
    whatsappNumber: "",
    email: "",
    villageName: "",
    wardNo: "",
    streetNameNumber: "",
    propertyNumber: "",
    applicantFullNameEnglish: "",
    applicantAadhaarNumber: "",
    utrNumber: "",
  });
  const [paymentReceipt, setPaymentReceipt] = useState<File | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const { isAuthenticated } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error(t("forms.noOutstanding.loginRequired"));
      navigate(`/login?redirect=${encodeURIComponent("/apply/no-outstanding-debts")}`);
      return;
    }

    if (!paymentReceipt) {
      toast.error(t("forms.noOutstanding.paymentRequired"));
      return;
    }
    setIsLoading(true);
    try {
      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value) formDataToSend.append(key, value);
      });
      formDataToSend.append("paymentReceipt", paymentReceipt);
      await apiClient.post("/applications/no-outstanding-debts", formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success(t("forms.noOutstanding.success"));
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
            <CardTitle>{t("forms.noOutstanding.title")}</CardTitle>
            <CardDescription>{t("forms.noOutstanding.description")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="financialYear">{t("forms.noOutstanding.labels.financialYear")}</Label>
                  <Input id="financialYear" name="financialYear" value={formData.financialYear} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="propertyOwnerName">{t("forms.noOutstanding.labels.propertyOwnerName")}</Label>
                  <Input id="propertyOwnerName" name="propertyOwnerName" value={formData.propertyOwnerName} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="aadhaarCardNumber">{t("forms.noOutstanding.labels.aadhaarCardNumber")}</Label>
                  <Input id="aadhaarCardNumber" name="aadhaarCardNumber" maxLength={12} value={formData.aadhaarCardNumber} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="villageName">{t("forms.noOutstanding.labels.villageName")}</Label>
                  <Input id="villageName" name="villageName" value={formData.villageName} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="wardNo">{t("forms.noOutstanding.labels.wardNo")}</Label>
                  <Input id="wardNo" name="wardNo" value={formData.wardNo} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="streetNameNumber">{t("forms.noOutstanding.labels.streetNameNumber")}</Label>
                  <Input id="streetNameNumber" name="streetNameNumber" value={formData.streetNameNumber} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="propertyNumber">{t("forms.noOutstanding.labels.propertyNumber")}</Label>
                  <Input id="propertyNumber" name="propertyNumber" value={formData.propertyNumber} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="applicantFullNameEnglish">{t("forms.noOutstanding.labels.applicantFullNameEnglish")}</Label>
                  <Input id="applicantFullNameEnglish" name="applicantFullNameEnglish" value={formData.applicantFullNameEnglish} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="applicantAadhaarNumber">{t("forms.noOutstanding.labels.applicantAadhaarNumber")}</Label>
                  <Input id="applicantAadhaarNumber" name="applicantAadhaarNumber" maxLength={12} value={formData.applicantAadhaarNumber} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="whatsappNumber">{t("forms.noOutstanding.labels.whatsappNumber")}</Label>
                  <Input id="whatsappNumber" name="whatsappNumber" type="tel" maxLength={10} value={formData.whatsappNumber} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">{t("forms.noOutstanding.labels.email")}</Label>
                  <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="utrNumber">{t("forms.noOutstanding.labels.utrNumber")}</Label>
                  <Input id="utrNumber" name="utrNumber" value={formData.utrNumber} onChange={handleChange} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="paymentReceipt">{t("forms.noOutstanding.labels.paymentReceipt")}</Label>
                <Input id="paymentReceipt" type="file" accept="image/*" onChange={(e) => setPaymentReceipt(e.target.files?.[0] || null)} required />
              </div>
              <div className="flex gap-4">
                <Button type="submit" disabled={isLoading} className="flex-1">{isLoading ? t("forms.noOutstanding.submitting") : t("forms.noOutstanding.submit")}</Button>
                <Button type="button" variant="outline" onClick={() => navigate("/apply")}>{t("forms.noOutstanding.cancel")}</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
};

export default NoOutstandingDebts;

