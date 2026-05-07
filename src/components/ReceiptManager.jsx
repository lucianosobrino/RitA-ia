import React, { useRef } from 'react';
import { RECEIPT_UNIT_GROUPS, RECEIPT_UNIT_OPTIONS } from '../hooks/useReceipts';
import EconomicoModal from './modals/EconomicoModal';
import EconomicoWorkflowModal from './modals/EconomicoWorkflowModal';
import ProductPriceModal from './modals/ProductPriceModal';

const ReceiptManager = ({
  economico,
  showEconomicoModal,
  setShowEconomicoModal,
  renderModalHelpButton,
  renderModalCloseButton,
  aiEnabled,
  apiKey,
  userStores,
  priceRecords,
  setPriceRecords,
  formatEuroAmount,
  showApiKeyGuideModal,
  setShowSettings,
  rememberProducts,
  deleteProductEverywhere,
  receiptPhotoCacheByRecordId,
  setReceiptPhotoCacheByRecordId,
  deleteReceiptPhotoFromDb,
  setCopiedProducts,
  showProductPriceModal,
  setShowProductPriceModal,
  selectedProductPriceName,
  selectedProductPriceMatchMode,
  setSelectedProductPriceMatchMode,
  shoppingAutoMinStores,
}) => {
  const economicoReceiptCameraRef = useRef(null);
  const economicoReceiptGalleryRef = useRef(null);
  const economicoPhotoLastTapRef = useRef(null);

  const {
    economicoCurrentResults,
    setEconomicoCurrentResults,
    economicoIsAnalyzing,
    economicoWorkflowOpen,
    setEconomicoWorkflowOpen,
    economicoWorkflowStep,
    setEconomicoWorkflowStep,
    economicoWorkflowMode,
    setEconomicoWorkflowMode,
    economicoReceiptSortMode,
    setEconomicoReceiptSortMode,
    economicoActiveTab,
    setEconomicoActiveTab,
    economicoPhotoZoomed,
    setEconomicoPhotoZoomed,
    economicoPhotoZoomForcePortrait,
    setEconomicoPhotoZoomForcePortrait,
    economicoMultiplyQtyByRowsByGroup,
    setEconomicoMultiplyQtyByRowsByGroup,
    economicoSelectedStore,
    setEconomicoSelectedStore,
    findStoreByName,
    formatUnitPriceLabel,
    toPersistedReceiptItem,
    normalizeReceiptItemsForDraft,
    isReceiptItemReadyForSave,
    updateEconomicoDraftItem,
    analyzeReceiptPhoto,
    deleteReceiptRecord,
    resetEconomicoDraft,
    unsaveReceiptItem,
    productPriceHistoryIndex,
    sortedEconomicoReceiptRecords,
    selectedProductPriceRows,
    selectedProductPriceLevelByRowId,
    isAnalyzingStorePhoto,
    setIsAnalyzingStorePhoto,
    storeSearchRadiusMeters,
    setStoreSearchRadiusMeters,
    storeSearchCount,
    setStoreSearchCount,
    storeSuggestions,
    setStoreSuggestions,
    storeGeoInfo,
    setStoreGeoInfo,
    storeGeoErrorDetails,
    setStoreGeoErrorDetails,
    analyzeStorePhoto,
    saveGroupedReceiptItemsToInternalList,
    saveReceiptProductsToInternalList
  } = economico;

  const openEconomicoWorkflow = () => {
    setEconomicoWorkflowMode("create");
    setEconomicoWorkflowStep(1);
    setEconomicoWorkflowOpen(true);
  };

  const closeEconomicoModal = () => setShowEconomicoModal(false);
  const closeEconomicoWorkflow = () => setEconomicoWorkflowOpen(false);

  const economicoRecords = sortedEconomicoReceiptRecords;

  return (
    <>
      <EconomicoModal
        showEconomicoModal={showEconomicoModal}
        closeEconomicoModal={closeEconomicoModal}
        renderModalHelpButton={renderModalHelpButton}
        renderModalCloseButton={renderModalCloseButton}
        aiEnabled={aiEnabled}
        economicoRecords={economicoRecords}
        formatEuroAmount={formatEuroAmount}
        findStoreByName={findStoreByName}
        receiptPhotoCacheByRecordId={receiptPhotoCacheByRecordId}
        setEconomicoCurrentResults={setEconomicoCurrentResults}
        normalizeReceiptItemsForDraft={normalizeReceiptItemsForDraft}
        setEconomicoWorkflowMode={setEconomicoWorkflowMode}
        setEconomicoWorkflowStep={setEconomicoWorkflowStep}
        setShowEconomicoWorkflowModal={setEconomicoWorkflowOpen}
        setEconomicoReceiptToDelete={deleteReceiptRecord}
        openEconomicoWorkflow={openEconomicoWorkflow}
        economicoReceiptSortMode={economicoReceiptSortMode}
        setEconomicoReceiptSortMode={setEconomicoReceiptSortMode}
      />

      <EconomicoWorkflowModal
        showEconomicoWorkflowModal={economicoWorkflowOpen}
        closeEconomicoWorkflow={closeEconomicoWorkflow}
        renderModalHelpButton={renderModalHelpButton}
        renderModalCloseButton={renderModalCloseButton}
        economicoWorkflowStep={economicoWorkflowStep}
        setEconomicoWorkflowStep={setEconomicoWorkflowStep}
        economicoWorkflowMode={economicoWorkflowMode}
        economicoCurrentResults={economicoCurrentResults}
        updateEconomicoDraftItem={updateEconomicoDraftItem}
        economicoSelectedStore={economicoSelectedStore}
        setEconomicoSelectedStore={setEconomicoSelectedStore}
        userStores={userStores}
        isAnalyzingStorePhoto={isAnalyzingStorePhoto}
        setIsAnalyzingStorePhoto={setIsAnalyzingStorePhoto}
        storeSearchRadiusMeters={storeSearchRadiusMeters}
        setStoreSearchRadiusMeters={setStoreSearchRadiusMeters}
        storeSearchCount={storeSearchCount}
        setStoreSearchCount={setStoreSearchCount}
        storeSuggestions={storeSuggestions}
        setStoreSuggestions={setStoreSuggestions}
        storeGeoInfo={storeGeoInfo}
        setStoreGeoInfo={setStoreGeoInfo}
        storeGeoErrorDetails={storeGeoErrorDetails}
        setStoreGeoErrorDetails={setStoreGeoErrorDetails}
        analyzeStorePhoto={analyzeStorePhoto}
        aiEnabled={aiEnabled}
        apiKey={apiKey}
        showApiKeyGuideModal={showApiKeyGuideModal}
        setShowSettings={setShowSettings}
        RECEIPT_UNIT_GROUPS={RECEIPT_UNIT_GROUPS}
        RECEIPT_UNIT_OPTIONS={RECEIPT_UNIT_OPTIONS}
        formatEuroAmount={formatEuroAmount}
        formatUnitPriceLabel={formatUnitPriceLabel}
        saveGroupedReceiptItemsToInternalList={saveGroupedReceiptItemsToInternalList}
        saveReceiptProductsToInternalList={saveReceiptProductsToInternalList}
        priceRecords={priceRecords}
        setPriceRecords={setPriceRecords}
        findStoreByName={findStoreByName}
        unsaveReceiptItem={unsaveReceiptItem}
        economicoReceiptCameraRef={economicoReceiptCameraRef}
        economicoReceiptGalleryRef={economicoReceiptGalleryRef}
        analyzeReceiptPhoto={analyzeReceiptPhoto}
        economicoIsAnalyzing={economicoIsAnalyzing}
        receiptPhotoCacheByRecordId={receiptPhotoCacheByRecordId}
        isReceiptItemReadyForSave={isReceiptItemReadyForSave}
        economicoPhotoZoomed={economicoPhotoZoomed}
        setEconomicoPhotoZoomed={setEconomicoPhotoZoomed}
        economicoPhotoZoomForcePortrait={economicoPhotoZoomForcePortrait}
        setEconomicoPhotoZoomForcePortrait={setEconomicoPhotoZoomForcePortrait}
        economicoPhotoLastTapRef={economicoPhotoLastTapRef}
      />

      <ProductPriceModal
        showProductPriceModal={showProductPriceModal}
        setShowProductPriceModal={setShowProductPriceModal}
        renderModalCloseButton={renderModalCloseButton}
        selectedProductPriceName={selectedProductPriceName}
        selectedProductPriceMatchMode={selectedProductPriceMatchMode}
        setSelectedProductPriceMatchMode={setSelectedProductPriceMatchMode}
        selectedProductPriceRows={selectedProductPriceRows}
        selectedProductPriceLevelByRowId={selectedProductPriceLevelByRowId}
        findStoreByName={findStoreByName}
        formatEuroAmount={formatEuroAmount}
      />
    </>
  );
};

export default ReceiptManager;
