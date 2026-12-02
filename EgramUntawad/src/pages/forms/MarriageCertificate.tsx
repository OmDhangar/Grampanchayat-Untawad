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

const MarriageCertificate = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    dateOfMarriage: "",
    placeOfMarriage: "",
    HusbandName: "",
    HusbandAadhaar: "",
    HusbandAge: "",
    HusbandFatherName: "",
    HusbandAddress: "",
    HusbandOccupation: "",
    wifeName: "",
    wifeAadhaar: "",
    wifeAge: "",
    wifeFatherName: "",
    wifeAddress: "",
    wifeOccupation: "",
    applicantFullName: "",
    whatsappNumber: "",
    email: "",
    utrNumber: "",
  });
  const [paymentReceipt, setPaymentReceipt] = useState<File | null>(null);
  const [documents, setDocuments] = useState<File[]>([]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const { isAuthenticated } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error(t("forms.marriage.loginRequired"));
      navigate(`/login?redirect=${encodeURIComponent("/apply/marriage-certificate")}`);
      return;
    }

    if (!paymentReceipt) {
      toast.error(t("forms.marriage.paymentRequired"));
      return;
    }
    setIsLoading(true);
    try {
      const formDataToSend = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value) formDataToSend.append(key, value);
      });
      formDataToSend.append("paymentReceipt", paymentReceipt);
      documents.forEach((doc) => formDataToSend.append("documents", doc));
      await apiClient.post("/applications/marriage-certificate", formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success(t("forms.marriage.success"));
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
            <CardTitle>{t("forms.marriage.title")}</CardTitle>
            <CardDescription>{t("forms.marriage.description")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-semibold">{t("forms.marriage.sectionTitles.marriageDetails")}</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="dateOfMarriage">{t("forms.marriage.labels.dateOfMarriage")}</Label>
                    <Input id="dateOfMarriage" name="dateOfMarriage" type="date" value={formData.dateOfMarriage} onChange={handleChange} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="placeOfMarriage">{t("forms.marriage.labels.placeOfMarriage")}</Label>
                    <Input id="placeOfMarriage" name="placeOfMarriage" value={formData.placeOfMarriage} onChange={handleChange} required />
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="font-semibold">{t("forms.marriage.sectionTitles.husbandDetails")}</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="HusbandName">{t("forms.marriage.labels.HusbandName")}</Label>
                    <Input id="HusbandName" name="HusbandName" value={formData.HusbandName} onChange={handleChange} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="HusbandAadhaar">{t("forms.marriage.labels.HusbandAadhaar")}</Label>
                    <Input id="HusbandAadhaar" name="HusbandAadhaar" maxLength={12} value={formData.HusbandAadhaar} onChange={handleChange} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="HusbandAge">{t("forms.marriage.labels.HusbandAge")}</Label>
                    <Input id="HusbandAge" name="HusbandAge" type="number" min={21} value={formData.HusbandAge} onChange={handleChange} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="HusbandFatherName">{t("forms.marriage.labels.HusbandFatherName")}</Label>
                    <Input id="HusbandFatherName" name="HusbandFatherName" value={formData.HusbandFatherName} onChange={handleChange} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="HusbandAddress">{t("forms.marriage.labels.HusbandAddress")}</Label>
                    <Input id="HusbandAddress" name="HusbandAddress" value={formData.HusbandAddress} onChange={handleChange} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="HusbandOccupation">{t("forms.marriage.labels.HusbandOccupation")}</Label>
                    <Input id="HusbandOccupation" name="HusbandOccupation" value={formData.HusbandOccupation} onChange={handleChange} />
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="font-semibold">{t("forms.marriage.sectionTitles.wifeDetails")}</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="wifeName">{t("forms.marriage.labels.wifeName")}</Label>
                    <Input id="wifeName" name="wifeName" value={formData.wifeName} onChange={handleChange} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wifeAadhaar">{t("forms.marriage.labels.wifeAadhaar")}</Label>
                    <Input id="wifeAadhaar" name="wifeAadhaar" maxLength={12} value={formData.wifeAadhaar} onChange={handleChange} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wifeAge">{t("forms.marriage.labels.wifeAge")}</Label>
                    <Input id="wifeAge" name="wifeAge" type="number" min={18} value={formData.wifeAge} onChange={handleChange} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wifeFatherName">{t("forms.marriage.labels.wifeFatherName")}</Label>
                    <Input id="wifeFatherName" name="wifeFatherName" value={formData.wifeFatherName} onChange={handleChange} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wifeAddress">{t("forms.marriage.labels.wifeAddress")}</Label>
                    <Input id="wifeAddress" name="wifeAddress" value={formData.wifeAddress} onChange={handleChange} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wifeOccupation">{t("forms.marriage.labels.wifeOccupation")}</Label>
                    <Input id="wifeOccupation" name="wifeOccupation" value={formData.wifeOccupation} onChange={handleChange} />
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="font-semibold">{t("forms.marriage.sectionTitles.applicantDetails")}</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="applicantFullName">{t("forms.marriage.labels.applicantFullName")}</Label>
                    <Input id="applicantFullName" name="applicantFullName" value={formData.applicantFullName} onChange={handleChange} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="whatsappNumber">{t("forms.marriage.labels.whatsappNumber")}</Label>
                    <Input id="whatsappNumber" name="whatsappNumber" type="tel" maxLength={10} value={formData.whatsappNumber} onChange={handleChange} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">{t("forms.marriage.labels.email")}</Label>
                    <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="utrNumber">{t("forms.marriage.labels.utrNumber")}</Label>
                    <Input id="utrNumber" name="utrNumber" value={formData.utrNumber} onChange={handleChange} required />
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="paymentReceipt">{t("forms.marriage.labels.paymentReceipt")}</Label>
                  <Input id="paymentReceipt" type="file" accept="image/*" onChange={(e) => setPaymentReceipt(e.target.files?.[0] || null)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="documents">{t("forms.marriage.labels.documents")}</Label>
                  <Input id="documents" type="file" multiple onChange={(e) => setDocuments(Array.from(e.target.files || []))} />
                </div>
              </div>
              <div className="flex gap-4">
                <Button type="submit" disabled={isLoading} className="flex-1">{isLoading ? t("forms.marriage.submitting") : t("forms.marriage.submit")}</Button>
                <Button type="button" variant="outline" onClick={() => navigate("/apply")}>{t("forms.marriage.cancel")}</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
};

export default MarriageCertificate;

