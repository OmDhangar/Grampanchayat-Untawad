import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { FileText, Upload, BookOpen, Clock, CheckCircle, XCircle, Image } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/context/AuthContext";
import { apiClient } from "@/lib/api";
import { toast } from "sonner";

interface Application {
  _id: string;
  applicationId: string;
  documentType: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  applicantId?: {
    fullName: string;
    email: string;
  };
}

const AdminDashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    if (!isAuthenticated || !user) {
      return;
    }

    const fetchApplications = async () => {
      try {
        let url = "/applications/admin";
        if (statusFilter !== "all") {
          url = `/applications/admin/filter?status=${statusFilter}`;
        }
        const response = await apiClient.get(url);
        const apps = response.data?.data || response.data || [];
        setApplications(Array.isArray(apps) ? apps : []);
      } catch (error: any) {
        console.error("Failed to fetch applications:", error);
        toast.error("Failed to load applications");
      } finally {
        setIsLoading(false);
      }
    };

    fetchApplications();
  }, [isAuthenticated, user, statusFilter]);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive", icon: any }> = {
      approved: { variant: "default", icon: CheckCircle },
      pending: { variant: "secondary", icon: Clock },
      rejected: { variant: "destructive", icon: XCircle },
      certificate_generated: { variant: "default", icon: CheckCircle },
      completed: { variant: "default", icon: CheckCircle },
    };
    
    const config = variants[status] || variants.pending;
    const Icon = config.icon;
    
    return (
      <Badge variant={config.variant} className="flex items-center gap-1 w-fit">
        <Icon className="w-3 h-3" />
        {status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
      </Badge>
    );
  };

  const getDocumentTypeName = (type: string) => {
    return type
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <h1 className="text-4xl font-bold text-foreground mb-2">Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage and monitor panchayat operations</p>
          </motion.div>

          <Tabs defaultValue="viewApplications" className="w-full">
            <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5 h-auto">
              <TabsTrigger value="viewApplications" className="py-2">
                <FileText className="w-4 h-4 mr-2" />
                Applications
              </TabsTrigger>
              <TabsTrigger value="uploadCertificates" className="py-2">
                <Upload className="w-4 h-4 mr-2" />
                Certificates
              </TabsTrigger>
              <TabsTrigger value="blogs" className="py-2">
                <BookOpen className="w-4 h-4 mr-2" />
                Blogs
              </TabsTrigger>
              <TabsTrigger value="schemes" className="py-2">
                <FileText className="w-4 h-4 mr-2" />
                Schemes
              </TabsTrigger>
              <TabsTrigger value="gallery" className="py-2">
                <Image className="w-4 h-4 mr-2" />
                Gallery
              </TabsTrigger>
            </TabsList>

            <TabsContent value="viewApplications" className="mt-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>All Applications</CardTitle>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                      <SelectItem value="certificate_generated">Certificate Generated</SelectItem>
                    </SelectContent>
                  </Select>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                      <p className="mt-4 text-muted-foreground">Loading applications...</p>
                    </div>
                  ) : applications.length === 0 ? (
                    <div className="text-center py-8">
                      <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground">No applications found</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {applications.map((app, index) => (
                        <motion.div
                          key={app._id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, delay: index * 0.1 }}
                          className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-muted rounded-lg gap-4 cursor-pointer hover:bg-muted/80 transition-colors"
                          onClick={() => navigate(`/application/${app._id}`)}
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-semibold text-foreground">{getDocumentTypeName(app.documentType)}</h3>
                              {getStatusBadge(app.status)}
                            </div>
                            <div className="flex gap-4 text-sm text-muted-foreground">
                              <span>ID: {app.applicationId}</span>
                              {app.applicantId && (
                                <span>Applicant: {app.applicantId.fullName}</span>
                              )}
                              <span>Applied: {new Date(app.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/application/${app._id}`);
                            }}
                          >
                            View Details
                          </Button>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="uploadCertificates" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Upload Certificates</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground mb-4">
                      View applications with approved status to upload certificates
                    </p>
                    <Button onClick={() => {
                      setStatusFilter("approved");
                      // Switch to viewApplications tab
                      const tabsList = document.querySelector('[value="viewApplications"]') as HTMLElement;
                      if (tabsList) tabsList.click();
                    }}>
                      View Approved Applications
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="blogs" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Blogs Management</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground mb-4">
                      Create, edit, and manage all panchayat blogs and announcements
                    </p>
                    <Button onClick={() => navigate("/admin/blogs")} className="gap-2">
                      <BookOpen className="w-4 h-4" />
                      Manage Blogs
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="schemes" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Scheme Management</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground mb-4">
                      Create, edit, and publish government schemes
                    </p>
                    <Button onClick={() => navigate("/admin/schemes")} className="gap-2">
                      <BookOpen className="w-4 h-4" />
                      Manage Schemes
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="gallery" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Gallery Management</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <Image className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground mb-4">
                      Upload and manage village photos and events gallery
                    </p>
                    <Button onClick={() => navigate("/admin/gallery")} className="gap-2">
                      <Image className="w-4 h-4" />
                      Manage Gallery
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default AdminDashboard;
