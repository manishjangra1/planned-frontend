"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, FileText, Download, Calendar, MapPin, DollarSign, Home, AlertCircle } from "lucide-react";
import vaultServiceInstance from "@/app/services/vaultService";
import { safeVaultField, formatVaultDate } from "@/app/utils/vaultDisplayHelper";
import { toast } from "sonner";

const PropertyDocumentViewPage = () => {
  const params = useParams();
  const router = useRouter();
  const documentId = params.id as string;

  const [document, setDocument] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDocument = async () => {
      if (!documentId) return;

      setLoading(true);
      setError(null);

      try {
        const response = await vaultServiceInstance.getPropertyDocumentById(documentId);

        if (response?.status === 200 && response?.data?.success) {
          setDocument(response.data.data);
        } else {
          setError(response?.data?.message || "Failed to load document");
          toast.error(response?.data?.message || "Failed to load document");
        }
      } catch (err: any) {
        const errorMessage = err?.message || "An error occurred while loading the document";
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchDocument();
  }, [documentId]);

  const getFileUrl = () => {
    if (!document?.fileUrl) return null;

    if (document.fileUrl.startsWith('http://') || document.fileUrl.startsWith('https://')) {
      return document.fileUrl;
    }

    if (document.fileUrl.startsWith('/storage/')) {
      const apiURL = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_BASE_URL || '';
      const baseURL = apiURL.replace(/\/api\/v1$/, '');
      return `${baseURL}${document.fileUrl}`;
    }

    return document.fileUrl;
  };

  const handleDownload = () => {
    const fileUrl = getFileUrl();
    if (fileUrl) {
      window.open(fileUrl, '_blank');
    } else {
      toast.error("File URL not available");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#425586] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading document...</p>
        </div>
      </div>
    );
  }

  if (error || !document) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Document Not Found</h2>
          <p className="text-gray-600 mb-6">{error || "The document you're looking for doesn't exist or has been removed."}</p>
          <button
            onClick={() => router.back()}
            className="px-6 py-3 bg-[#425586] text-white rounded-lg hover:bg-[#3a4a76] transition-colors inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </button>

        </div>
      </div>
    );
  }

  const fileUrl = getFileUrl();
  const isPdf = document.mimeType === 'application/pdf' || document.fileName?.toLowerCase().endsWith('.pdf');
  const fileExtension = document.fileName?.split('.').pop()?.toLowerCase() || '';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.back()}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Go back"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>

              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-green-500 to-green-600 rounded-lg">
                  <Home className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Property Document</h1>
                  <p className="text-sm text-gray-500 mt-1">{safeVaultField(document.fileName) || "Untitled Document"}</p>
                </div>
              </div>
            </div>
            {fileUrl && (
              <button
                onClick={handleDownload}
                className="px-4 py-2 bg-[#425586] text-white rounded-lg hover:bg-[#3a4a76] transition-colors inline-flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Document Details Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-24">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">Document Details</h2>

              <div className="space-y-4">
                {document.propertyType && (
                  <div>
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                      <Home className="w-4 h-4" />
                      <span>Property Type</span>
                    </div>
                    <p className="text-gray-900 font-medium capitalize">
                      {safeVaultField(document.propertyType)}
                    </p>
                  </div>
                )}

                {document.documentType && (
                  <div>
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                      <FileText className="w-4 h-4" />
                      <span>Document Type</span>
                    </div>
                    <p className="text-gray-900 font-medium capitalize">
                      {safeVaultField(document.documentType)}
                    </p>
                  </div>
                )}

                {document.propertyAddress && (
                  <div>
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                      <MapPin className="w-4 h-4" />
                      <span>Property Address</span>
                    </div>
                    <p className="text-gray-900">
                      {safeVaultField(document.propertyAddress)}
                    </p>
                  </div>
                )}

                {document.parcelNumber && safeVaultField(document.parcelNumber) && (
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Parcel Number (APN)</div>
                    <p className="text-gray-900 font-mono font-medium">
                      {safeVaultField(document.parcelNumber)}
                    </p>
                  </div>
                )}

                {document.description && (
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Description</div>
                    <p className="text-gray-900">
                      {safeVaultField(document.description)}
                    </p>
                  </div>
                )}

                {document.purchaseDate && (
                  <div>
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                      <Calendar className="w-4 h-4" />
                      <span>Purchase Date</span>
                    </div>
                    <p className="text-gray-900">
                      {formatVaultDate(document.purchaseDate)}
                    </p>
                  </div>
                )}

                {document.purchasePrice && (
                  <div>
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                      <DollarSign className="w-4 h-4" />
                      <span>Purchase Price</span>
                    </div>
                    <p className="text-gray-900 font-medium">
                      ${safeVaultField(document.purchasePrice)}
                    </p>
                  </div>
                )}

                {document.currentValue && (
                  <div>
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                      <DollarSign className="w-4 h-4" />
                      <span>Current Value</span>
                    </div>
                    <p className="text-gray-900 font-medium">
                      ${safeVaultField(document.currentValue)}
                    </p>
                  </div>
                )}

                {document.fileSize && (
                  <div>
                    <div className="text-sm text-gray-500 mb-1">File Size</div>
                    <p className="text-gray-900">
                      {(document.fileSize / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                )}

                {document.createdAt && (
                  <div>
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                      <Calendar className="w-4 h-4" />
                      <span>Uploaded</span>
                    </div>
                    <p className="text-gray-900">
                      {formatVaultDate(document.createdAt)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Document Viewer */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              {fileUrl ? (
                <div className="w-full" style={{ minHeight: '600px' }}>
                  {isPdf ? (
                    <iframe
                      src={fileUrl}
                      className="w-full h-[calc(100vh-200px)] min-h-[600px] border-0"
                      title="Document Viewer"
                    />
                  ) : (
                    <div className="p-8 text-center">
                      <div className="mb-6">
                        <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600 mb-4">
                          Preview not available for {fileExtension.toUpperCase()} files
                        </p>
                        <button
                          onClick={handleDownload}
                          className="px-6 py-3 bg-[#425586] text-white rounded-lg hover:bg-[#3a4a76] transition-colors inline-flex items-center gap-2"
                        >
                          <Download className="w-4 h-4" />
                          Download to View
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-8 text-center">
                  <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">File URL not available</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDocumentViewPage;
