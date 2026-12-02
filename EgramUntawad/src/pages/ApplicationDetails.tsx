import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { apiClient } from "@/lib/api";
import { toast } from "sonner";
import { CheckCircle, Clock, XCircle, Download, Upload } from "lucide-react";

interface Application {
  _id: string;
  applicationId: string;
  documentType: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  adminRemarks?: string;
  uploadedFiles?: Array<{
    _id: string;
    fileName: string;
    originalName: string;
    filePath: string;
  }>;
  generatedCertificate?: {
    fileName: string;
    filePath: string;
  };
  formData?: any;
}

const ApplicationDetails = () => {
  const { applicationId } = useParams<{ applicationId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [application, setApplication] = useState<Application | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [adminRemarks, setAdminRemarks] = useState("");
  const [certificateFile, setCertificateFile] = useState<File | null>(null);
  const [reviewStatus, setReviewStatus] = useState<"approved" | "rejected" | "">("");

  useEffect(() => {
    const fetchApplication = async () => {
      try {
        const response = await apiClient.get(`/applications/${applicationId}`);
        const appData = response.data?.data || response.data;
        
        // Combine the nested objects into one
        const combinedData = {
          ...appData.application, // This spreads all keys: _id, status, documentType, etc.
          formData: appData.formData  // This adds the nested formData
        };

        setApplication(combinedData);
        
        if (combinedData?.adminRemarks) {
          setAdminRemarks(combinedData.adminRemarks);
        }
      } catch (error: any) {
        toast.error("Failed to load application details");
        navigate("/dashboard");
      } finally {
        setIsLoading(false);
      }
    };

    if (applicationId) {
      fetchApplication();
    }
  }, [applicationId, navigate]);

  const handleReview = async () => {
    if (!reviewStatus || !adminRemarks.trim()) {
      toast.error("Please select status and add remarks");
      return;
    }

    setIsSubmitting(true);
    try {
      await apiClient.post(`/applications/admin/review/${applicationId}`, {
        status: reviewStatus,
        adminRemarks,
      });
      toast.success(`Application ${reviewStatus} successfully`);
      // Reload application data
      const response = await apiClient.get(`/applications/${applicationId}`);
      const appData = response.data?.data || response.data;
      const combinedData = {
        ...appData.application,
        formData: appData.formData
      };
      setApplication(combinedData);
      setReviewStatus("");
      setAdminRemarks("");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to review application");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCertificateUpload = async () => {
    if (!certificateFile) {
      toast.error("Please select a certificate file");
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("certificate", certificateFile);
      await apiClient.post(`/applications/admin/certificate/${applicationId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Certificate uploaded successfully");
      // Reload application data
      const response = await apiClient.get(`/applications/${applicationId}`);
      const appData = response.data?.data || response.data;
      const combinedData = {
        ...appData.application,
        formData: appData.formData
      };
      setApplication(combinedData);
      setCertificateFile(null);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to upload certificate");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadFile = async (fileId: string, fileName: string) => {
    try {
      const response = await apiClient.get(`/applications/files/${applicationId}/${fileId}/signed-url`);
      const url = response.data?.data?.secureUrl || response.data?.secureUrl;
      if (url) {
        window.open(url, "_blank");
      }
    } catch (error: any) {
      toast.error("Failed to download file");
    }
  };

  const handleDownloadCertificate = async () => {
    if (!application?.generatedCertificate) return;
    try {
      const response = await apiClient.get(`/applications/files/${applicationId}/certificate/signed-url`);
      const url = response.data?.data?.secureUrl || response.data?.secureUrl;
      if (url) {
        window.open(url, "_blank");
      }
    } catch (error: any) {
      toast.error("Failed to download certificate");
    }
  };

  const getStatusBadge = (status: string) => {
    // If status is undefined, null, or empty, default to "pending"
    const safeStatus = status || "pending";

    const variants: Record<string, { variant: "default" | "secondary" | "destructive", icon: any }> = {
      approved: { variant: "default", icon: CheckCircle },
      pending: { variant: "secondary", icon: Clock },
      rejected: { variant: "destructive", icon: XCircle },
      certificate_generated: { variant: "default", icon: CheckCircle },
      completed: { variant: "default", icon: CheckCircle },
    };
    
    // Use safeStatus to find the config
    const config = variants[safeStatus] || variants.pending;
    const Icon = config.icon;
    
    return (
      <Badge variant={config.variant} className="flex items-center gap-1 w-fit">
        <Icon className="w-3 h-3" />
        {/* Use safeStatus for the split and formatting */}
        {safeStatus.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-16 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Loading application details...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!application) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-16">
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">Application not found</p>
              <Button className="mt-4" onClick={() => navigate("/dashboard")}>
                Back to Dashboard
              </Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  const isAdmin = user?.role === "admin";
  const canReview = isAdmin && application.status === "pending";
  const canUploadCertificate = isAdmin && application.status === "approved";
  const canDownloadCertificate = application.status === "certificate_generated";

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Application Details</CardTitle>
                <CardDescription>Application ID: {application.applicationId}</CardDescription>
              </div>
              {getStatusBadge(application.status)}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2">Document Type</h3>
              <p className="text-muted-foreground">
                {application.documentType}
              </p>
            </div>

            {application.formData && (
              <div>
                <h3 className="font-semibold mb-2">Form Data</h3>
                <div className="bg-muted p-4 rounded-lg space-y-2">
                  {Object.entries(application.formData).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="font-medium">{key}:</span>
                      <span className="text-muted-foreground">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {application.uploadedFiles && application.uploadedFiles.length > 0 && (
              <div>
                <h3 className="font-semibold mb-2">Uploaded Files</h3>
                <div className="space-y-2">
                  {application.uploadedFiles.map((file) => (
                    <div key={file._id} className="flex items-center justify-between p-2 bg-muted rounded">
                      <span className="text-sm">{file.originalName || file.fileName}</span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDownloadFile(file._id, file.fileName)}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {canDownloadCertificate && application.generatedCertificate && (
              <div>
                <h3 className="font-semibold mb-2">Generated Certificate</h3>
                <Button onClick={handleDownloadCertificate} className="w-full">
                  <Download className="w-4 h-4 mr-2" />
                  Download Certificate
                </Button>
              </div>
            )}

            {canReview && (
              <Card>
                <CardHeader>
                  <CardTitle>Review Application</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant={reviewStatus === "approved" ? "default" : "outline"}
                        onClick={() => setReviewStatus("approved")}
                      >
                        Approve
                      </Button>
                      <Button
                        type="button"
                        variant={reviewStatus === "rejected" ? "destructive" : "outline"}
                        onClick={() => setReviewStatus("rejected")}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="adminRemarks">Admin Remarks *</Label>
                    <Textarea
                      id="adminRemarks"
                      value={adminRemarks}
                      onChange={(e) => setAdminRemarks(e.target.value)}
                      placeholder="Enter your remarks..."
                      required
                    />
                  </div>
                  <Button onClick={handleReview} disabled={isSubmitting} className="w-full">
                    {isSubmitting ? "Submitting..." : "Submit Review"}
                  </Button>
                </CardContent>
              </Card>
            )}

            {canUploadCertificate && (
              <Card>
                <CardHeader>
                  <CardTitle>Upload Certificate</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="certificate">Certificate File *</Label>
                    <Input
                      id="certificate"
                      type="file"
                      accept="application/pdf,image/*"
                      onChange={(e) => setCertificateFile(e.target.files?.[0] || null)}
                    />
                  </div>
                  <Button onClick={handleCertificateUpload} disabled={isSubmitting || !certificateFile} className="w-full">
                    <Upload className="w-4 h-4 mr-2" />
                    {isSubmitting ? "Uploading..." : "Upload Certificate"}
                  </Button>
                </CardContent>
              </Card>
            )}

            {application.adminRemarks && (
              <div>
                <h3 className="font-semibold mb-2">Admin Remarks</h3>
                <p className="text-muted-foreground bg-muted p-4 rounded-lg">{application.adminRemarks}</p>
              </div>
            )}

            <div className="flex gap-4">
              <Button variant="outline" onClick={() => navigate(isAdmin ? "/admin" : "/dashboard")}>
                Back to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
};

export default ApplicationDetails;

