// Helper function to update localStorage with user plan data
export const updateUserDataInLocalStorage = (newPlanData: any) => {
  try {
    console.log('🔄 Updating localStorage with new plan data:', newPlanData);
    
    // Validate that we have the required data
    if (!newPlanData || !newPlanData.activePlan) {
      console.error('❌ Invalid plan data provided:', newPlanData);
      return false;
    }
    
    // Get existing user data from localStorage
    const existingUserData = localStorage.getItem('userData');
    let userData = existingUserData ? JSON.parse(existingUserData) : {};
    
    console.log('📦 Existing userData from localStorage:', userData);
    
    // Create a clean update object with only the necessary fields
    const updateData = {
      activePlan: newPlanData.activePlan,
      purchaseHistory: newPlanData.purchaseHistory,
      userPlan: newPlanData.userPlan,
      recentTransactions: newPlanData.recentTransactions,
      lastUpdated: new Date().toISOString()
    };
    
    // Merge the update data with existing user data
    userData = {
      ...userData,
      ...updateData
    };
    
    console.log('✅ Updated userData before saving:', userData);
    console.log('🎯 New activePlan:', userData.activePlan);
    console.log('📋 New purchaseHistory length:', userData.purchaseHistory?.length || 0);
    
    // Save updated user data back to localStorage
    localStorage.setItem('userData', JSON.stringify(userData));
    
    // Verify the save was successful
    const verification = localStorage.getItem('userData');
    if (verification) {
      const parsedVerification = JSON.parse(verification);
      console.log('✅ localStorage verification successful:', parsedVerification.activePlan);
      return true;
    } else {
      console.error('❌ localStorage verification failed');
      return false;
    }
  } catch (error) {
    console.error('❌ Error updating localStorage:', error);
    return false;
  }
};
