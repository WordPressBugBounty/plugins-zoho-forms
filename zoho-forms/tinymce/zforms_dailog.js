function zforms_submit()
{
	var perma_link = $.trim(document.getElementById("permalink").value);
	if(perma_link.length==0)
	{
		document.getElementById("permaLinkError").style.display="block";
		document.getElementById("permaLinkError").innerHTML="Please enter your form's public link.";
		document.getElementById("permaContainer").classList.add("zf-wb-errorCont");
		return;
	}
	if(perma_link.toLowerCase().indexOf("https://") !== 0)
	{
		document.getElementById("permaLinkError").style.display="block";
		document.getElementById("permaLinkError").innerHTML="Enter a valid permalink Url";
		document.getElementById("permaContainer").classList.add("zf-wb-errorCont");
		return;
	}
	var src = perma_link;

		var urlParams = '';
		if($("#queryParamsCB").is(":checked")){
			var hasError = false;
			var paramsDiv = $("#urlParamsDiv").find("div[elname=paramsDiv]");
			$(paramsDiv).find("div[eltype=keyValPair]").each(function(index,elem){
				var paramKeyRegex = /^[a-zA-Z0-9-_]+$/;
				var paramKey = $.trim($(elem).find("input[elname=paramKey]").val());
				var paramVal = $.trim($(elem).find("input[elname=value]").val());
				if(!paramKeyRegex.test(paramKey)){
					hasError = true;
					$(elem).find("input[elname=paramKey]").parent("div").addClass("zf-wb-errorCont");
				}
				if(paramKey!='' && paramVal!=''){
					if(urlParams!=''){
						urlParams+="&";
					}
					urlParams+=paramKey+"="+encodeURIComponent(paramVal);
				}
			});
			if(hasError){
				$("#paramError").show();
				return;
			}
		}
		var formWidth = document.getElementById('formWidth');
		var widthUnit = $("#formWidth").closest(".embedInputCont").find("i.selected").attr("size_symbol") || "%";
		if(formWidth.value=="")
		{
			formWidth.value="100"+widthUnit;
		}else if(!/(px|%)$/.test(formWidth.value)){
			formWidth.value=formWidth.value+widthUnit;
		}
		var formHeight = document.getElementById('formHeight');
		var heightUnit = $("#formHeight").closest(".embedInputCont").find("i").attr("size_symbol") || "px";
		if(formHeight.value=="")
		{
			formHeight.value="600"+heightUnit;
		}else if(!/(px|%)$/.test(formHeight.value)){
			formHeight.value=formHeight.value+heightUnit;
		}
		var tag = '[zohoForms src=';
		tag += src;
		tag += ' width=';
		tag += formWidth.value;
		var isAutoHeight = !$("#autoHeightCB").is(":checked");
		// With auto height the form resizes itself, so height is added to the shortcode only for a custom height.
		if(!isAutoHeight){
			tag += ' height=';
			tag += formHeight.value;
		}

		if(urlParams !=''){
			tag +=' urlparams="'+urlParams+'"';
		}
		tag +=' type=js';
		if(isAutoHeight){
			tag +=' autoheight=true'
		}
		tag += '/]';
		insertShortCode(tag);
}

function insertShortCode(shortCodeString){
		if(window.tinyMCE)
		{
			var tmce_ver=window.tinyMCE.majorVersion;
			if (tmce_ver>="4")
			{
				window.tinyMCE.execCommand('mceInsertContent', false, shortCodeString);
			}
			else
			{
				window.tinyMCE.execInstanceCommand('content', 'mceInsertContent', false, shortCodeString);
			}
			tinyMCEPopup.editor.execCommand('mceRepaint');
			tinyMCEPopup.close();
		}
}

function hideError()
{
	if(document.getElementById("permaContainer").classList.contains("zf-wb-errorCont"))
	{
		document.getElementById("permaContainer").classList.remove("zf-wb-errorCont");
		document.getElementById("permaLinkError").style.display="none";
	}
}

function showOrHideUrlParamsDiv(){
	$("#paramError").hide();
	if($("#queryParamsCB").is(":checked")){
		var urlParamsDiv = $("#urlParamsDiv");
		var paramsDiv = $(urlParamsDiv).find("div[elname=paramsDiv]");
		$(paramsDiv).empty();
		var newParam = $(urlParamsDiv).find("div[elname=paramTemplate]").clone();
		$(newParam).removeAttr("elname");
		$(newParam).css("display", "");
		$(paramsDiv).append($(newParam));
		$(urlParamsDiv).slideDown();
	}else{
		$("#urlParamsDiv").slideUp();
	}
}
function addUrlParam(elem){
	var urlParamsDiv = $("#urlParamsDiv");
	var newParam = $(urlParamsDiv).find("div[elname=paramTemplate]").clone();
	$(newParam).removeAttr("elname");
	$(newParam).css("display", "");
	$(newParam).insertAfter($(elem).parent().parent("div[eltype=keyValPair]"));
}

function deleteParam(elem){
	$(elem).parent().parent("div").remove();
	var urlParamsDiv = $("#urlParamsDiv");
	var paramsDiv = $(urlParamsDiv).find("div[elname=paramsDiv]");
	var parmsCount = $(paramsDiv).find("div[eltype=keyValPair]").length;
	if(parmsCount == 0){
		$("#queryParamsCB").prop("checked",false);
		$("#urlParamsDiv").slideUp();
	}
}
function selectWidthUnit(elem){
	$(elem).siblings("i").removeClass("selected");
	$(elem).addClass("selected");
}
function allowOnlyNumbers(elem){
	var value = elem.value.replace(/[^0-9]/g, "");
	if(elem.value !== value){
		elem.value = value;
	}
}
function disableHeight(){
	if($("#autoHeightCB").is(":checked")){
		$("#formHeightDiv").css("display", "");
	}else{
		$("#formHeightDiv").hide();
	}
}

function hideparamError(elem){
	$(elem).parent("div").removeClass("zf-wb-errorCont");
	$("#paramError").hide();
}
