-- ----------------------------------------------------------
-- MDB Tools - A library for reading MS Access database files
-- Copyright (C) 2000-2011 Brian Bruns and others.
-- Files in libmdb are licensed under LGPL and the utilities under
-- the GPL, see COPYING.LIB and COPYING files respectively.
-- Check out http://mdbtools.sourceforge.net
-- ----------------------------------------------------------

-- That file uses encoding UTF-8

CREATE TABLE [tblBusinessTypes]
 (
	[CoCode]			Long Integer, 
	[BusinessTypeCode]			Long Integer, 
	[BusinessTypeName]			Text (50), 
	[UserID]			Long Integer, 
	[EntryDate]			DateTime
);

CREATE TABLE [tblClaimSettlementMode]
 (
	[CoCode]			Long Integer, 
	[ClaimSettlementModeCode]			Long Integer, 
	[ClaimSettlementModeName]			Text (50), 
	[UserID]			Long Integer, 
	[EntryDate]			DateTime
);

CREATE TABLE [tblClaimStatus]
 (
	[CoCode]			Long Integer, 
	[ClaimStatusCode]			Long Integer, 
	[ClaimStatusName]			Text (50), 
	[UserID]			Long Integer, 
	[EntryDate]			DateTime
);

CREATE TABLE [tblCoverTypes]
 (
	[CoCode]			Long Integer, 
	[CoverTypeCode]			Long Integer, 
	[CoverTypeName]			Text (50), 
	[RiskClassificationCode]			Long Integer, 
	[UserID]			Long Integer, 
	[EntryDate]			DateTime
);

CREATE TABLE [tblInsurers]
 (
	[CoCode]			Long Integer, 
	[InsurerCode]			Long Integer, 
	[InsurerName]			Text (50), 
	[ContactPerson]			Text (50), 
	[LedgerName]			Text (50), 
	[ClientCategoryCode]			Long Integer, 
	[Occupation]			Text (30), 
	[PIN]			Text (30), 
	[Address1]			Text (50), 
	[Address2]			Text (50), 
	[Town]			Text (50), 
	[POBox]			Text (20), 
	[TelephoneNo]			Text (15), 
	[MobileNo]			Text (15), 
	[FaxNo]			Text (15), 
	[EMail]			Text (100), 
	[UserID]			Long Integer, 
	[EntryDate]			DateTime
);

CREATE TABLE [tblPolicyStatus]
 (
	[CoCode]			Long Integer, 
	[PolicyStatusCode]			Long Integer, 
	[PolicyStatusName]			Text (50), 
	[UserID]			Long Integer, 
	[EntryDate]			DateTime
);

CREATE TABLE [tblRiskClassCategories]
 (
	[CoCode]			Long Integer, 
	[RiskClassCategoryCode]			Long Integer, 
	[RiskClassCategoryName]			Text (50), 
	[UserID]			Long Integer, 
	[EntryDate]			DateTime
);

CREATE TABLE [tblRiskClassMemos]
 (
	[CoCode]			Long Integer, 
	[RiskClassMemoCode]			Long Integer, 
	[RiskClassMemoName]			Text (50), 
	[UserID]			Long Integer, 
	[EntryDate]			DateTime, 
	[RiskClassMemoAlias]			Text (100), 
	[Priority]			Long Integer
);

CREATE TABLE [tblRiskClauses]
 (
	[CoCode]			Long Integer, 
	[RiskClauseCode]			Long Integer, 
	[RiskClauseName]			Text (100), 
	[RiskClassificationCode]			Long Integer, 
	[UserID]			Long Integer, 
	[EntryDate]			DateTime, 
	[RiskCode]			Long Integer
);

CREATE TABLE [tblRiskMemoDetail]
 (
	[CoCode]			Long Integer, 
	[RiskCode]			Long Integer, 
	[RiskClassMemoCode]			Long Integer, 
	[RiskClassMemoText]			Memo/Hyperlink (255)
);

CREATE TABLE [tblRisks]
 (
	[CoCode]			Long Integer, 
	[RiskCode]			Long Integer, 
	[RiskShortName]			Text (5), 
	[RiskName]			Text (50), 
	[ClaimReference]			Text (5), 
	[RiskClassificationCode]			Long Integer, 
	[RiskClassCategoryCode]			Long Integer, 
	[BrokerCommisionRate]			Double, 
	[AgencyCommisionRate]			Double, 
	[DirectCommisionRate]			Double, 
	[UserID]			Long Integer, 
	[EntryDate]			DateTime
);

CREATE TABLE [tblVehicleBody]
 (
	[CoCode]			Long Integer, 
	[VehicleBodyCode]			Long Integer, 
	[VehicleBodyName]			Text (50), 
	[UserID]			Long Integer, 
	[EntryDate]			DateTime
);

CREATE TABLE [tblVehicleMake]
 (
	[CoCode]			Long Integer, 
	[VehicleMakeCode]			Long Integer, 
	[VehicleMakeName]			Text (50), 
	[UserID]			Long Integer, 
	[EntryDate]			DateTime
);

CREATE TABLE [tblVehicleStatusType]
 (
	[CoCode]			Long Integer, 
	[VehicleStatusCode]			Long Integer, 
	[VehicleStatusName]			Text (50), 
	[UserID]			Long Integer, 
	[EntryDate]			DateTime
);


