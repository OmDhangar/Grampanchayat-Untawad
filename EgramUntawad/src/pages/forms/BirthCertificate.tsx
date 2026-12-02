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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiClient } from "@/lib/api";
import useTranslation from "@/lib/useTranslation";
import { toast } from "sonner";

const BirthCertificate = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    financialYear: "",
    childName: "",
    dateOfBirth: "",
    placeOfBirth: "",
    gender: "",
    fatherName: "",
    motherName: "",
    applicantFullNameEnglish: "",
    applicantFullNameDevanagari: "",
    whatsappNumber: "",
    email: "",
    address: "",
    utrNumber: "",
    permanentAddressParent: "",
    parentsAddressAtBirth: "",
    fatherOccupation: "",
    motherOccupation: "",
  });
  const [paymentReceipt, setPaymentReceipt] = useState<File | null>(null);
  const [documents, setDocuments] = useState<File[]>([]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handlePaymentReceiptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setPaymentReceipt(e.target.files[0]);
    }
  };

  const handleDocumentsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setDocuments(Array.from(e.target.files));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      toast.error(t("forms.birth.loginRequired"));
      navigate(`/login?redirect=${encodeURIComponent("/apply/birth-certificate")}`);
      return;
    }

    if (!paymentReceipt) {
      toast.error(t("forms.birth.paymentRequired"));
      return;
    }

    setIsLoading(true);

    try {
      const formDataToSend = new FormData();
      
      // Append all text fields
      Object.entries(formData).forEach(([key, value]) => {
        if (value) {
          formDataToSend.append(key, value);
        }
      });

      // Append files
      formDataToSend.append("paymentReceipt", paymentReceipt);
      documents.forEach((doc) => {
        formDataToSend.append("documents", doc);
      });

      await apiClient.post("/applications/birth-certificate", formDataToSend, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success(t("forms.birth.success"));
      navigate("/dashboard");
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || "Failed to submit application";
      toast.error(errorMessage);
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
            <CardTitle>{t("forms.birth.title")}</CardTitle>
            <CardDescription>{t("forms.birth.description")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="financialYear">{t("forms.birth.labels.financialYear")}</Label>
                  <Input
                    id="financialYear"
                    name="financialYear"
                    value={formData.financialYear}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="childName">{t("forms.birth.labels.childName")}</Label>
                  <Input
                    id="childName"
                    name="childName"
                    value={formData.childName}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth">{t("forms.birth.labels.dateOfBirth")}</Label>
                  <Input
                    id="dateOfBirth"
                    name="dateOfBirth"
                    type="text"
                    placeholder="dd-mm-yyyy"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="placeOfBirth">{t("forms.birth.labels.placeOfBirth")}</Label>
                  <Input
                    id="placeOfBirth"
                    name="placeOfBirth"
                    value={formData.placeOfBirth}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">{t("forms.birth.labels.gender")}</Label>
                  <Select value={formData.gender} onValueChange={(value) => handleSelectChange("gender", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder={t("forms.birth.labels.gender")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">{t("forms.birth.labels.genderOptions.male")}</SelectItem>
                      <SelectItem value="Female">{t("forms.birth.labels.genderOptions.female")}</SelectItem>
                      <SelectItem value="Other">{t("forms.birth.labels.genderOptions.other")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fatherName">{t("forms.birth.labels.fatherName")}</Label>
                  <Input
                    id="fatherName"
                    name="fatherName"
                    value={formData.fatherName}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="motherName">{t("forms.birth.labels.motherName")}</Label>
                  <Input
                    id="motherName"
                    name="motherName"
                    value={formData.motherName}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fatherOccupation">{t("forms.birth.labels.fatherOccupation")}</Label>
                  <Input
                    id="fatherOccupation"
                    name="fatherOccupation"
                    value={formData.fatherOccupation}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="motherOccupation">{t("forms.birth.labels.motherOccupation")}</Label>
                  <Input
                    id="motherOccupation"
                    name="motherOccupation"
                    value={formData.motherOccupation}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="applicantFullNameEnglish">{t("forms.birth.labels.applicantFullNameEnglish")}</Label>
                  <Input
                    id="applicantFullNameEnglish"
                    name="applicantFullNameEnglish"
                    value={formData.applicantFullNameEnglish}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="applicantFullNameDevanagari">{t("forms.birth.labels.applicantFullNameDevanagari")}</Label>
                  <Input
                    id="applicantFullNameDevanagari"
                    name="applicantFullNameDevanagari"
                    value={formData.applicantFullNameDevanagari}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="whatsappNumber">{t("forms.birth.labels.whatsappNumber")}</Label>
                  <Input
                    id="whatsappNumber"
                    name="whatsappNumber"
                    type="tel"
                    maxLength={10}
                    value={formData.whatsappNumber}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">{t("forms.birth.labels.email")}</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">{t("forms.birth.labels.address")}</Label>
                  <Textarea
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="permanentAddressParent">{t("forms.birth.labels.permanentAddressParent")}</Label>
                  <Textarea
                    id="permanentAddressParent"
                    name="permanentAddressParent"
                    value={formData.permanentAddressParent}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="parentsAddressAtBirth">{t("forms.birth.labels.parentsAddressAtBirth")}</Label>
                  <Textarea
                    id="parentsAddressAtBirth"
                    name="parentsAddressAtBirth"
                    value={formData.parentsAddressAtBirth}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="utrNumber">{t("forms.birth.labels.utrNumber")}</Label>
                  <Input
                    id="utrNumber"
                    name="utrNumber"
                    value={formData.utrNumber}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="paymentReceipt">{t("forms.birth.labels.paymentReceipt")}</Label>
                  <Input
                    id="paymentReceipt"
                    type="file"
                    accept="image/*"
                    onChange={handlePaymentReceiptChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="documents">{t("forms.birth.labels.documents")}</Label>
                  <Input
                    id="documents"
                    type="file"
                    multiple
                    onChange={handleDocumentsChange}
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <Button type="submit" disabled={isLoading} className="flex-1">
                  {isLoading ? t("forms.birth.submitting") : t("forms.birth.submit")}
                </Button>
                <Button type="button" variant="outline" onClick={() => navigate("/apply")}>
                  {t("forms.birth.cancel")}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
};

export default BirthCertificate;

