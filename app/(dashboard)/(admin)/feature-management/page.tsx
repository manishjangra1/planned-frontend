'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Switch,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Tabs,
  Tab,
  TextField,
  InputAdornment,
  Tooltip,
  IconButton,
  Collapse,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import {
  Settings,
  Save,
  RefreshCcw,
  Search,
  ChevronDown,
  ChevronUp,
  Package,
  Shield,
  Zap,
  HelpCircle,
  AlertCircle,
  CheckCircle,
  Copy,
  FileText,
  Image,
  Share2,
  Database,
  HeadphonesIcon,
  Star,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';
import {
  ALL_SYSTEM_FEATURES,
  FEATURE_CATEGORIES,
  getFeaturesByCategory,
  SystemFeature,
} from '@/app/utils/allSystemFeatures';

interface Plan {
  _id: string;
  name: string;
  price: number;
  features: string[];
  enabledFeatures?: string[]; // New field for feature management
  isActive: boolean;
}

const FeatureManagementPage = () => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [featureStates, setFeatureStates] = useState<Record<string, boolean>>({});

  // Category icons
  const getCategoryIcon = (categoryId: string) => {
    switch (categoryId) {
      case 'obituary':
        return <FileText className="w-5 h-5" />;
      case 'media':
        return <Image className="w-5 h-5" />;
      case 'sharing':
        return <Share2 className="w-5 h-5" />;
      case 'storage':
        return <Database className="w-5 h-5" />;
      case 'support':
        return <HeadphonesIcon className="w-5 h-5" />;
      case 'advanced':
        return <Zap className="w-5 h-5" />;
      default:
        return <Package className="w-5 h-5" />;
    }
  };

  // Fetch all packages (NEW system)
  const fetchPlans = async () => {
    setLoading(true);
    try {
      // Fetch NEW packages instead of OLD plans
      const response = await appServiceInstance.getPackages();
      if (response && response.status === 200) {
        const packagesData = response.data?.data || response.data || [];

        // Store the raw package data with features
        const plansData = packagesData.map((pkg: any) => ({
          _id: pkg._id,
          name: pkg.name,
          price: pkg.price,
          features: pkg.features, // Keep the features object
          isActive: pkg.isActive,
          rawPackage: pkg // Store complete package data
        }));

        setPlans(plansData);
        if (plansData.length > 0 && !selectedPlan) {
          const firstPlan = plansData[0];
          setSelectedPlan(firstPlan);
          initializePackageFeatureStates(firstPlan.rawPackage || firstPlan);
        }
      } else if (!response) {
        toast.error('No response from server');
      }
    } catch (error: any) {
      console.error('Error fetching packages:', error);
      toast.error(error?.message || 'Failed to fetch packages');
    } finally {
      setLoading(false);
    }
  };

  // Initialize feature states from NEW package system
  const initializePackageFeatureStates = (pkg: any) => {
    const states: Record<string, boolean> = {};
    // Initialize all features as disabled first
    ALL_SYSTEM_FEATURES.forEach(feature => {
      states[feature.id] = false;
    });

    // Map package features to feature states (convert camelCase to snake_case)
    if (pkg.features) {
      // Direct mappings from package features to UI feature IDs
      states['trifold_obituary'] = pkg.features.trifoldObituary === true;
      states['booklet_obituary'] = pkg.features.bookletObituary === true;
      states['voice_obituary'] = pkg.features.voiceRecording === true;
      states['video_obituary'] = pkg.features.videoRecording === true;
      states['photo_slideshow'] = pkg.features.photoSlideshow === true;
      states['qr_code'] = pkg.features.qrCode === true;
      states['memorial_page'] = pkg.features.memorialPageYears > 0;
      states['timeline'] = pkg.features.timeline === true;

      // Additional features that might be enabled by default
      states['gallery'] = true; // Media gallery is available to all
      // states['timeline'] = true; // Timeline is available to all

      // Set storage based on package tier
      if (pkg.name === 'Tier Four') {
        states['premium_storage'] = true;
      } else if (pkg.name === 'Tier Three') {
        states['standard_storage'] = true;
      } else {
        states['basic_storage'] = true;
      }
    }

    console.log('Package features:', pkg.features);
    console.log('Initialized states:', states);

    setFeatureStates(states);
  };

  // Initialize feature states for selected plan
  const initializeFeatureStates = (plan: Plan) => {
    const states: Record<string, boolean> = {};

    // Initialize all features as disabled
    ALL_SYSTEM_FEATURES.forEach(feature => {
      states[feature.id] = false;
    });

    // Enable features that are in the plan
    if (plan.enabledFeatures) {
      plan.enabledFeatures.forEach(featureId => {
        states[featureId] = true;
      });
    } else if (plan.features) {
      // Fallback to text features if enabledFeatures not set
      // Try to match text features to feature IDs
      plan.features.forEach(featureText => {
        const matchedFeature = ALL_SYSTEM_FEATURES.find(
          f => f.name.toLowerCase() === featureText.toLowerCase() ||
            f.id === featureText
        );
        if (matchedFeature) {
          states[matchedFeature.id] = true;
        }
      });
    }

    setFeatureStates(states);
  };

  // Handle feature toggle
  const handleFeatureToggle = (featureId: string) => {
    setFeatureStates(prev => ({
      ...prev,
      [featureId]: !prev[featureId],
    }));
    setUnsavedChanges(true);
  };

  // Toggle all features in a category
  const toggleCategoryFeatures = (categoryId: string, enable: boolean) => {
    const categoryFeatures = getFeaturesByCategory(categoryId as any);
    const newStates = { ...featureStates };

    categoryFeatures.forEach(feature => {
      newStates[feature.id] = enable;
    });

    setFeatureStates(newStates);
    setUnsavedChanges(true);
  };

  // Save feature changes
  const handleSaveChanges = async () => {
    if (!selectedPlan) return;

    try {
      // Map feature states to package feature format (convert snake_case to camelCase)
      const packageFeatures = {
        trifoldObituary: featureStates['trifold_obituary'] || false,
        bookletObituary: featureStates['booklet_obituary'] || false,
        voiceRecording: featureStates['voice_obituary'] || false,
        videoRecording: featureStates['video_obituary'] || false,
        photoSlideshow: featureStates['photo_slideshow'] || false,
        qrCode: featureStates['qr_code'] || false,
        memorialPageYears: featureStates['memorial_page'] ? 2 : 0, // 5 years if enabled
        timeline: featureStates['timeline'] || false,
      };

      // Update package with new features
      const updatedPackage = {
        features: packageFeatures,
      };

      console.log('Saving package features:', packageFeatures);

      const response = await appServiceInstance.updatePackage(selectedPlan._id, updatedPackage);

      if (response && response.status === 200) {
        toast.success('Package features updated successfully');
        setUnsavedChanges(false);
        fetchPlans(); // Refresh packages
      } else {
        throw new Error('Failed to update package features');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to save changes');
    }
  };

  // Handle plan selection
  const handlePlanSelect = async (plan: any) => {
    if (unsavedChanges) {
      setIsDialogOpen(true);
      return;
    }
    setSelectedPlan(plan);

    // Use the stored raw package data or fetch if needed
    if (plan.rawPackage) {
      initializePackageFeatureStates(plan.rawPackage);
    } else if (plan.features && typeof plan.features === 'object') {
      initializePackageFeatureStates(plan);
    } else {
      // Fetch the full package data if not available
      try {
        const response = await appServiceInstance.getPackages();
        if (response && response.status === 200) {
          const packages = response.data?.data || response.data || [];
          const selectedPackage = packages.find((pkg: any) => pkg._id === plan._id);
          if (selectedPackage) {
            initializePackageFeatureStates(selectedPackage);
          }
        }
      } catch (error) {
        console.error('Error fetching package details:', error);
      }
    }
  };

  // Toggle category expansion
  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(categoryId)) {
        newSet.delete(categoryId);
      } else {
        newSet.add(categoryId);
      }
      return newSet;
    });
  };

  // Filter features based on search
  const filterFeatures = (features: SystemFeature[]) => {
    if (!searchTerm) return features;
    return features.filter(
      feature =>
        feature.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        feature.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  // Copy feature configuration
  const copyFeatureConfig = () => {
    const config = Object.entries(featureStates)
      .filter(([_, enabled]) => enabled)
      .map(([featureId, _]) => featureId);

    navigator.clipboard.writeText(JSON.stringify(config, null, 2));
    toast.success('Feature configuration copied to clipboard');
  };

  useEffect(() => {
    fetchPlans();
    // Expand all categories by default
    setExpandedCategories(new Set(FEATURE_CATEGORIES.map(c => c.id)));
  }, []);

  // Calculate statistics
  const stats = {
    totalFeatures: ALL_SYSTEM_FEATURES.length,
    enabledFeatures: Object.values(featureStates).filter(v => v).length,
    categories: FEATURE_CATEGORIES.length,
  };

  if (loading && plans.length === 0) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#425586] mx-auto mb-4"></div>
            <p className="text-gray-600">Loading plans...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="bg-white rounded-xl p-6 mb-6 shadow-sm border border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-1">Feature Management</h1>
            <p className="text-sm text-gray-600">
              Enable or disable features for each subscription plan
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outlined"
              startIcon={<RefreshCcw className="w-4 h-4" />}
              onClick={fetchPlans}
              className="!border-gray-300"
            >
              Refresh
            </Button>
            {unsavedChanges && (
              <Button
                variant="contained"
                startIcon={<Save className="w-4 h-4" />}
                onClick={handleSaveChanges}
                className="!bg-gradient-to-r !from-[#425586] !to-[#4A90E2]"
              >
                Save Changes
              </Button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-blue-600 font-medium">Total Features</p>
                <p className="text-2xl font-bold text-blue-800">{stats.totalFeatures}</p>
              </div>
              <Package className="w-8 h-8 text-blue-400" />
            </div>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-green-600 font-medium">Enabled</p>
                <p className="text-2xl font-bold text-green-800">{stats.enabledFeatures}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-400" />
            </div>
          </div>
          <div className="bg-purple-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-purple-600 font-medium">Categories</p>
                <p className="text-2xl font-bold text-purple-800">{stats.categories}</p>
              </div>
              <Settings className="w-8 h-8 text-purple-400" />
            </div>
          </div>
        </div>
      </div>

      {unsavedChanges && (
        <Alert severity="warning" className="mb-4">
          You have unsaved changes. Don't forget to save before switching plans!
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Plan Selector */}
        <div className="lg:col-span-1">
          <Card className="shadow-sm">
            <CardContent>
              <Typography variant="h6" className="mb-4 font-semibold">
                Select Plan
              </Typography>
              <div className="space-y-2">
                {plans.map(plan => (
                  <div
                    key={plan._id}
                    onClick={() => handlePlanSelect(plan)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all ${selectedPlan?._id === plan._id
                        ? 'border-[#425586] bg-[#425586]/5'
                        : 'border-gray-200 hover:border-gray-300'
                      }`}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-medium text-gray-800">{plan.name}</p>
                        <p className="text-xs text-gray-500">${plan.price}/mo</p>
                      </div>
                      {plan.isActive && (
                        <Chip label="Active" size="small" color="success" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="shadow-sm mt-4">
            <CardContent>
              <Typography variant="h6" className="mb-4 font-semibold">
                Quick Actions
              </Typography>
              <div className="space-y-2">
                <Button
                  fullWidth
                  variant="outlined"
                  size="small"
                  startIcon={<Copy className="w-4 h-4" />}
                  onClick={copyFeatureConfig}
                >
                  Copy Config
                </Button>
                <Button
                  fullWidth
                  variant="outlined"
                  size="small"
                  color="success"
                  onClick={() => {
                    const newStates: Record<string, boolean> = {};
                    ALL_SYSTEM_FEATURES.forEach(f => newStates[f.id] = true);
                    setFeatureStates(newStates);
                    setUnsavedChanges(true);
                  }}
                >
                  Enable All
                </Button>
                <Button
                  fullWidth
                  variant="outlined"
                  size="small"
                  color="error"
                  onClick={() => {
                    const newStates: Record<string, boolean> = {};
                    ALL_SYSTEM_FEATURES.forEach(f => newStates[f.id] = false);
                    setFeatureStates(newStates);
                    setUnsavedChanges(true);
                  }}
                >
                  Disable All
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Feature Management */}
        <div className="lg:col-span-3">
          <Card className="shadow-sm">
            <CardContent>
              <div className="flex justify-between items-center mb-4">
                <Typography variant="h6" className="font-semibold">
                  Features for {selectedPlan?.name || 'Select a plan'}
                </Typography>
                <TextField
                  size="small"
                  placeholder="Search features..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search className="w-4 h-4 text-gray-400" />
                      </InputAdornment>
                    ),
                    endAdornment: searchTerm && (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          onClick={() => setSearchTerm('')}
                          className="hover:text-red-500 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </div>

              {selectedPlan ? (
                <div className="space-y-4">
                  {FEATURE_CATEGORIES.map(category => {
                    const features = filterFeatures(
                      getFeaturesByCategory(category.id as any)
                    );
                    const enabledCount = features.filter(
                      f => featureStates[f.id]
                    ).length;
                    const isExpanded = expandedCategories.has(category.id);

                    return (
                      <div
                        key={category.id}
                        className="border border-gray-200 rounded-lg overflow-hidden"
                      >
                        <div
                          className="bg-gray-50 px-4 py-3 flex items-center justify-between cursor-pointer hover:bg-gray-100"
                          onClick={() => toggleCategory(category.id)}
                        >
                          <div className="flex items-center gap-3">
                            {getCategoryIcon(category.id)}
                            <div>
                              <p className="font-medium text-gray-800">
                                {category.name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {enabledCount} of {features.length} enabled
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              size="small"
                              variant="text"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleCategoryFeatures(category.id, true);
                              }}
                            >
                              Enable All
                            </Button>
                            <Button
                              size="small"
                              variant="text"
                              color="error"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleCategoryFeatures(category.id, false);
                              }}
                            >
                              Disable All
                            </Button>
                            <IconButton size="small">
                              {isExpanded ? <ChevronUp /> : <ChevronDown />}
                            </IconButton>
                          </div>
                        </div>

                        <Collapse in={isExpanded}>
                          <div className="p-4 space-y-2">
                            {features.map(feature => (
                              <div
                                key={feature.id}
                                className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50"
                              >
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <p className="font-medium text-gray-800">
                                      {feature.name}
                                    </p>
                                    <Tooltip title={feature.id}>
                                      <Chip
                                        label={feature.id}
                                        size="small"
                                        variant="outlined"
                                        className="!text-xs"
                                      />
                                    </Tooltip>
                                  </div>
                                  <p className="text-sm text-gray-600 mt-1">
                                    {feature.description}
                                  </p>
                                </div>
                                <FormControlLabel
                                  control={
                                    <Switch
                                      checked={featureStates[feature.id] || false}
                                      onChange={() => handleFeatureToggle(feature.id)}
                                      color="primary"
                                    />
                                  }
                                  label=""
                                />
                              </div>
                            ))}
                          </div>
                        </Collapse>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Settings className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Select a plan to manage its features</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Unsaved Changes Dialog */}
      <Dialog open={isDialogOpen} onClose={() => setIsDialogOpen(false)}>
        <DialogTitle>Unsaved Changes</DialogTitle>
        <DialogContent>
          <Alert severity="warning">
            You have unsaved changes. Do you want to save them before switching plans?
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={() => {
              setIsDialogOpen(false);
              setUnsavedChanges(false);
            }}
            color="error"
          >
            Discard Changes
          </Button>
          <Button
            onClick={async () => {
              await handleSaveChanges();
              setIsDialogOpen(false);
            }}
            variant="contained"
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default FeatureManagementPage;