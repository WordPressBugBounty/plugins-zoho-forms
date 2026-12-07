<?php

require_once dirname(__FILE__).'/../zforms_config.php';

?>

<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN">
<html>
    <head>
        
		<title>Zoho Forms</title>
		<meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
		<script language="javascript" type="text/javascript" src="<?php echo get_option('siteurl') ?>/wp-includes/js/tinymce/tiny_mce_popup.js"></script>
		<script language="javascript" type="text/javascript" src="<?php echo get_option('siteurl') ?>/wp-includes/js/tinymce/utils/mctabs.js"></script>
		<script language="javascript" type="text/javascript" src="<?php echo get_option('siteurl') ?>/wp-includes/js/tinymce/utils/form_utils.js"></script>
		<script type="text/javascript" src="jquery.js"></script>
		<script language="javascript" type="text/javascript" src="zforms_dailog.js"></script> 
		<link href="../zohoforms-block.css" rel="stylesheet">
		<link href="zforms_newdialog.css" rel="stylesheet">
    </head>
    <body style="background: rgba(0,0,0,0.7);">
	
		<div class="zf-WpPopupContainer zf-wb-containerWrapper">
		<div class="zf-WpMainWrap">

            <div class="connFormCont">
			<div id="embedActionsDiv" class="embedActionsDiv">
				<div class="zconnectMainCont">
					<div id="permaLinkDiv" class="zf-wb-outerWrapper">
						<div class="zf-wb-innerWrapper" id="permaContainer">
							<label>Enter your form's permalink URL <em>*</em></label>
							<textarea id="permalink" rows="4" style="width: 100%;" onchange="hideError();"></textarea>
							<p id="permaLinkError" style="display: none;">Please enter your form's permalink URL.</p>
							<span>Need help finding your permalink? <a href="https://help.zoho.com/portal/en/kb/forms/sharing-forms/articles/sharing-a-form-publicly#Sharing_a_link" target="_blank">Learn more</a></span>
						</div>
					</div>
					<div class="embedFormDivider"></div>
					<div class="embedFormUsing">
						<div class="embedFormInputField">
							<span>
								<label>Width </label>
								<div class="embedInputCont">
									<input type="text" id="formWidth" placeholder="100" oninput="allowOnlyNumbers(this);">
									<div class="embedInputPer">
										<i onclick="selectWidthUnit(this);" size_symbol="px">px</i>
										<i class="selected" onclick="selectWidthUnit(this);" size_symbol="%">%</i>
									</div>
								</div>
								
							</span>
							<div id="autoHeightDiv" class="cusCheckBox autoHeightDiv">
								<input type="checkbox" id="autoHeightCB" onchange="disableHeight();">
								<label for="autoHeightCB">Set Custom Height.</label>
							</div>
							<span id="formHeightDiv" style="display: none;">
								<label>Height </label>
								<div class="embedInputCont">
									<input type="text" id="formHeight" class="formHeight" placeholder="600" oninput="allowOnlyNumbers(this);">
									<div class="embedInputPer">
										<i size_symbol="px">px</i>
									</div>
								</div>
								
							</span>
						</div>
					</div>
					<div class="embedFormDivider"></div>
					<div class="embedIncldeParamtrs">
						<div class="cusCheckBox">
							<input type="checkbox" id="queryParamsCB" onchange="showOrHideUrlParamsDiv();">
							<label for="queryParamsCB">Add URL Parameters</label>
						</div>
						<span>Prefill form fields and track where responses come from.</span>
					</div>
					<div id="urlParamsDiv" class="embedParameterValue" style="display: none;">
						<div class="embedField">
							<div class="embedFiel_Col1">
								<label>Parameter Name</label>
							</div>
							<div class="embedFiel_Col2">
								<label>Parameter Value </label>
							</div>
						</div>
						<div class="clearBoth"></div>
						<div elname="paramsDiv"></div>
						<div class="clearBoth"></div>
						<div elname="paramTemplate" class="addparamsWrap" eltype="keyValPair" style="display: none;">
							<div class="addParamaFeld">
								<input type="text" elname="paramKey" maxlength="50" onchange="hideparamError(this);">
							</div>
							<div class="addParamaFeld">
								<input type="text" elname="value" maxlength="50">
							</div>
							<div class="zf-Wp-plusminus">
								<span class="fiedPropPlus" elname="addParam" onclick="addUrlParam(this);"></span>
								<span class="fiedPropMinus" elname="deleteParam" onclick="deleteParam(this);"></span>
							</div>
						</div>
					</div>
					<div class="zf-wb-errorCont" id="paramError" style="display: none;">
						<p>Parameters should contain only alphanumeric characters, underscore, and hyphen.</p>
					</div>
				</div>
				<div class="connFormFooter">
					<button type="button" class="greenBtnNew" onclick="zforms_submit();">
						<em elem="loadingImgElem" class="newBtnLoader" style="display: none;"></em>Embed Form
					</button>
				</div>
			</div>
			</div>
		</div>
		</div>
					
	</body>
</html>
