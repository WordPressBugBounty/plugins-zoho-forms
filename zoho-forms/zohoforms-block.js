

var wpElem = wp.element;
var wpCreateElem = wpElem.createElement;
var favIcon = wpCreateElem("img", {
  	src: zohoFormsBlock.favIconPath,
  	alt: "Zoho Forms"
});
function zfIsSafeFormUrl(url){
	if(typeof url !== "string" || url.length === 0){
		return false;
	}
	try{
		return new URL(url.trim()).protocol === "https:";
	}catch(e){
		return false;
	}
}
var zohoFormsAttributes = {
	zf_short_code: {type: 'string'},
	formPerma: {type: 'string'},
	height: {type: 'string'},
	width: {type: 'string'},
	type: {type: 'string'},
	formtitle: {type : 'string'},
	autoheight: {type: 'boolean'},
};
wp.blocks.registerBlockType('zoho/zoho-forms',{
	apiVersion: 3,
	title: 'Zoho Forms',
  	icon: favIcon,
  	category: 'embed',
  	attributes: zohoFormsAttributes,
  	edit:function (props){ //Any edit or onclick of zohoforms block on editor, this edit function will be called.
  		/*
  			1. If form is already embedded using zohoform block, then iframe will be constructed and returned.
  			2. Else, embed popup will be created with createElement function and returned at end of edit function. 
		*/
  		var zformsShortCode = props.attributes.zf_short_code;
  		var isEmbedded = zformsShortCode !=undefined && zformsShortCode.length!=0;
  		// The block renders inside the editor iframe, so DOM lookups must be scoped to this block's element, not the admin document.
  		var blockRef = wpElem.useRef(null);
  		var blockProps = wp.blockEditor.useBlockProps({ ref: blockRef, className: isEmbedded ? undefined : "zf-wb-containerWrapper" });
  		function getElem(selector){
  			return jQuery(blockRef.current).find(selector);
  		}
  		var isAutoHeight = props.attributes.autoheight === true || props.attributes.autoheight === "true";
  		wpElem.useEffect(function(){
  			if(!isAutoHeight || !blockRef.current){
  				return;
  			}
  			var ownerWindow = blockRef.current.ownerDocument.defaultView;
  			if(!ownerWindow){
  				return;
  			}
  			function onFormResize(event){
  				var evntData = event.data;
  				if(!evntData || evntData.constructor != String || !blockRef.current){
  					return;
  				}
  				var zf_ifrm_data = evntData.split("|");
  				if(zf_ifrm_data.length != 2 && zf_ifrm_data.length != 3){
  					return;
  				}
  				var iframe = blockRef.current.querySelector("iframe");
  				if(!iframe){
  					return;
  				}
  				var zf_perma = zf_ifrm_data[0];
  				if(iframe.src.indexOf("formperma") < 0 || iframe.src.indexOf(zf_perma) < 0){
  					return;
  				}
  				var zf_ifrm_ht_nw = (parseInt(zf_ifrm_data[1], 10) + 15) + "px";
  				var prevIframeHeight = iframe.style.height;
  				var zf_tout = false;
  				if(zf_ifrm_data.length == 3){
  					iframe.scrollIntoView();
  					zf_tout = true;
  				}
  				if(prevIframeHeight != zf_ifrm_ht_nw){
  					if(zf_tout){
  						ownerWindow.setTimeout(function(){
  							iframe.style.height = zf_ifrm_ht_nw;
  						}, 500);
  					}else{
  						iframe.style.height = zf_ifrm_ht_nw;
  					}
  				}
  			}
  			ownerWindow.addEventListener("message", onFormResize, false);
  			return function(){
  				ownerWindow.removeEventListener("message", onFormResize, false);
  			};
  		}, [isAutoHeight, props.attributes.formPerma]);
  		if(isEmbedded){
  			var iframeSrc = props.attributes.formPerma;
  			if(!zfIsSafeFormUrl(iframeSrc)){
  				return wpCreateElem("div", blockProps, wpCreateElem("p", { className: "zf-wb-invalidForm" }, "This Zoho Forms block has an invalid form URL. Please remove the block and embed the form again."));
  			}
  			if(isAutoHeight && iframeSrc && iframeSrc.indexOf("zf_rszfm=") === -1){
  				iframeSrc += (iframeSrc.indexOf("?") === -1 ? "?" : "&") + "zf_rszfm=1";
  			}
  			return wpCreateElem("div", blockProps, wpCreateElem("iframe", {src: iframeSrc, width: props.attributes.width, height: props.attributes.height, style: { border: "none", width: props.attributes.width, height: props.attributes.height, transition: "all 0.5s ease" }, frameborder:"0", allow : "geolocation;microphone;camera", "aria-label" : props.attributes.formtitle}));
  		}
		var $ = jQuery;
		function deleteParam(elem){
			$(elem).parent().parent("div").remove();
			var urlParamsDiv = getElem("#urlParamsDiv");
			var paramsDiv = $(urlParamsDiv).find("div[elname=paramsDiv]");
			var parmsCount = $(paramsDiv).find("div[eltype=keyValPair]").length;
			if(parmsCount == 0){
				getElem("#queryParamsCB").prop("checked",false);
				getElem("#urlParamsDiv").slideUp();
			}
		}
		function addNewParam(elem){
			var urlParamsDiv = getElem("#urlParamsDiv");
			var newParam = $(urlParamsDiv).find("div[elname=paramTemplate]").clone();
			$(newParam).removeAttr("elname");
			$(newParam).css("display", "");
			bindParamRow(newParam);
			$(newParam).insertAfter($(elem).parent().parent("div[eltype=keyValPair]"));
		}
		function hideparamError(elem){
			$(elem).parent("div").removeClass("zf-wb-errorCont");
			getElem("#paramError").hide();
		}
		// Inline onclick strings would resolve against the iframe's window, where these functions don't exist.
		function bindParamRow(row){
			$(row).find("input[elname=paramKey]").on("change", function(){ hideparamError(this); });
			$(row).find("span[elname=deleteParam]").on("click", function(){ deleteParam(this); });
			$(row).find("span[elname=addParam]").on("click", function(){ addNewParam(this); });
		}
  		//hide perma link error
  		function hideError(){
  			var permaLinkErrElem = getElem('#permaLinkError');
  			$(permaLinkErrElem).parent().removeClass("zf-wb-errorCont");
  			$(permaLinkErrElem).hide();
  		}
  		//This function will be called on clicking embed button after entering the form permalink.
  		function zf_block_embed(){
  			var formTitle = '';
  			var formPerma = String(getElem("#permalink").val()).trim();
  			var permaLinkErrElem = getElem('#permaLinkError');
  			if(formPerma.length==0){
  				$(permaLinkErrElem).text("Please enter your form's permalink URL.");
  				$(permaLinkErrElem).parent().addClass("zf-wb-errorCont");
  				$(permaLinkErrElem).show();
  				return;
  			}
  			if(!zfIsSafeFormUrl(formPerma)){
  				$(permaLinkErrElem).text("Enter a valid permalink Url");
  				$(permaLinkErrElem).parent().addClass("zf-wb-errorCont");
  				$(permaLinkErrElem).show();
  				return;
  			}
  			var widthVal = getElem("#formWidth").val();
  			var widthUnit = getElem("#formWidth").closest(".embedInputCont").find("i.selected").attr("size_symbol") || "%";
  			if(widthVal == ""){
  				widthVal = "100" + widthUnit;
  			}else if(!/(px|%)$/.test(widthVal)){
  				widthVal = widthVal + widthUnit;
  			}
  			var heightVal = getElem("#formHeight").val();
  			var heightUnit = getElem("#formHeight").closest(".embedInputCont").find("i").attr("size_symbol") || "px";
  			if(heightVal == ""){
  				heightVal = "600" + heightUnit;
  			}else if(!/(px|%)$/.test(heightVal)){
  				heightVal = heightVal + heightUnit;
  			}
  			var embedType = "js";
			var autoHeight = !getElem("#autoHeightCB").is(":checked");
			var urlParams = '';
			if(getElem("#queryParamsCB").is(":checked")){
				var hasError = false;
				var paramsDiv = getElem("#urlParamsDiv").find("div[elname=paramsDiv]");
				$(paramsDiv).find("div[eltype=keyValPair]").each(function(index,elem){
					var paramKeyRegex = /^[a-zA-Z0-9-_]+$/;
					var paramKey = String($(elem).find("input[elname=paramKey]").val()).trim();
					var paramVal = String($(elem).find("input[elname=value]").val()).trim();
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
					getElem("#paramError").show();
					return;
				}
			}
  			saveShortCode(formPerma,widthVal,heightVal,embedType,autoHeight,urlParams, formTitle);
  		}


  		//saving shotcode and rendering the form
  		function saveShortCode(formPerma,width,height,embedType,autoHeight,urlParams, formTitle){
  			if(!zfIsSafeFormUrl(formPerma)){
  				return;
  			}
  			var escapedFormTitle = formTitle.replace(/'/g, "&#39;").replace(/"/g, "&quot;");
  			// With auto height the form resizes itself, so height is added to the shortcode only for a custom height.
  			var heightAttr = autoHeight ? "" : " height="+height;
  			var urlParamsAttr = urlParams ? " urlparams="+urlParams : "";
  			var shortCode="[zohoForms formtitle='" + escapedFormTitle + "' src="+formPerma+" width="+width+heightAttr+" type="+embedType+" autoheight="+autoHeight+urlParamsAttr+" /]";
  			props.setAttributes({zf_short_code:shortCode});
  			props.setAttributes({formPerma:formPerma});
  			props.setAttributes({height:height});
  			props.setAttributes({width:width});
  			props.setAttributes({type:embedType});
  			props.setAttributes({autoheight:autoHeight});
  			props.setAttributes({formtitle:formTitle});
  			getElem("#blockEditShortCodeDiv").show();
  		}
  		function showOrHideUrlParamsDiv(){
  			getElem("#paramError").hide();
  			if(getElem("#queryParamsCB").is(":checked")){
  				var urlParamsDiv = getElem("#urlParamsDiv");
				var paramsDiv = $(urlParamsDiv).find("div[elname=paramsDiv]");
				$(paramsDiv).empty();
				var newParam = $(urlParamsDiv).find("div[elname=paramTemplate]").clone();
				$(newParam).removeAttr("elname");
				bindParamRow(newParam);
				$(newParam).css("display", "");
				$(paramsDiv).append($(newParam));
				$(urlParamsDiv).slideDown();
			}else{
				getElem("#urlParamsDiv").hide();
			}
  		}

		function selectWidthUnit(event){
			var $unit = jQuery(event.currentTarget);
			$unit.siblings("i").removeClass("selected");
			$unit.addClass("selected");
		}
		function allowOnlyNumbers(event){
			var value = event.target.value.replace(/[^0-9]/g, "");
			if(event.target.value !== value){
				event.target.value = value;
			}
		}
		function disableOrEnableHeight(){
			if(getElem("#autoHeightCB").is(":checked")){
				getElem("#formHeightDiv").css("display", "");
			}else{
				getElem("#formHeightDiv").hide();
			}
		}
  		/*
  			When form is not embedded already, popup will be constructed with createElement function and then returned finally at end of edit function.
		*/
  		var permaLinkEmbedDiv = wpCreateElem("div",
									{
										id : "formPermaLinkPasteDiv",
										class: "zf-wb-outerWrapper"
									},
									wpCreateElem("div",
										{ 
											class: "zf-wb-innerWrapper"
										},
										wpCreateElem("label",null,"Enter your form's permalink URL",wpCreateElem("em",null,"*")),
										wpCreateElem("textarea",
						 					{ 
						 						id: "permalink", 
						 						rows: "4", 
						 						onChange: hideError, 
						 						style: { width: '100%' } 
						 					}
						 				),
						 				wpCreateElem("p", { id: "permaLinkError", style: {display:'none'} },"Please enter the permalink URL."),
						 				wpCreateElem("span",null,"Need help finding your permalink? ",wpCreateElem("a",{href: "https://help.zoho.com/portal/en/kb/forms/sharing-forms/articles/sharing-a-form-publicly#Sharing_a_link", target: "_blank"},"Learn more"))
									),);
		var urlParamsCBDiv = wpCreateElem("div",{
									class: "embedIncldeParamtrs"
								},
								wpCreateElem("div", {class: "cusCheckBox"}, wpCreateElem("input", {
								  type: "checkbox",
								  id: "queryParamsCB",
								  onChange: showOrHideUrlParamsDiv,
								}), wpCreateElem("label", {
								  for: "queryParamsCB"
								}, "Add URL Parameters")),
								wpCreateElem("span",null,"Prefill form fields and track where responses come from."));
		var urlParamDiv = wpCreateElem("div", 
							  {
							    id: "urlParamsDiv",
							    class: "embedParameterValue",
							    style: {display:'none'}
							  }, 
							  wpCreateElem("div", 
							    {
							      class: "embedField"
							    }, 
							    wpCreateElem("div", 
							      {
							        class: "embedFiel_Col1"
							      }, 
							      wpCreateElem("label", null, "Parameter Name")
							    ), 
							    wpCreateElem("div", 
							      {
							        class: "embedFiel_Col2"
							      }, 
							      wpCreateElem("label", null, "Parameter Value")
							      ),
							      
							      
							      
							    ),
							  wpCreateElem("div", 
							      {
							        class: "clearBoth"
							      }), 
							  wpCreateElem("div", 
							        {
							          elname: "paramsDiv"
							        }, 
							        
							      ), 
							  	wpCreateElem("div", 
							        {
							          class: "clearBoth"
							        }
							      ),
							    wpCreateElem("div", {
							    	elname: "paramTemplate",
							    	class: "addparamsWrap",
							    	eltype: "keyValPair",
							    	style: {display:'none'}
							  	}, 

							  	wpCreateElem("div", {
							    	class: "addParamaFeld"
							  	}, wpCreateElem("input", {
							    type: "text",
							    elname: "paramKey",
							    maxlength: "50"
							  })),
							   wpCreateElem("div", {
							    class: "addParamaFeld"
							  },  wpCreateElem("input", {
							    type: "text",
							    elname: "value",
							    maxlength: "50"
							  })), 
							  	wpCreateElem("div",{
							  		class :"zf-Wp-plusminus"
							  	},
							  	wpCreateElem("span",{
							  		class:"fiedPropPlus",
							  		elname: "addParam",
							  	}),
							  	wpCreateElem("span",{
							  		class:"fiedPropMinus",
							  		elname: "deleteParam",
							  	}),
							  	),
							   ) );
		var autoHeightCBDiv = wpCreateElem("div", 
								{
								  id: "autoHeightDiv",
								  class: "cusCheckBox autoHeightDiv"
								}, wpCreateElem("input", {
								  type: "checkbox",
								  id: "autoHeightCB",
								  onChange: disableOrEnableHeight
								}), wpCreateElem("label", {
								  for: "autoHeightCB"
								}, "Set custom height"));
		var embedActionDiv = wpCreateElem("div",
								{
    								id: "embedActionsDiv",
    								class: "embedActionsDiv"
  								},
  								wpCreateElem("div", { class: "zconnectMainCont" },
  								permaLinkEmbedDiv,
  								wpCreateElem("div", { class: "embedFormDivider" }),
  								wpCreateElem("div",
  								{
  									class: "embedFormUsing",
  								},
  								wpCreateElem("div",
      									{
      										class: "embedFormInputField"
      									},
      									wpCreateElem("span", null,
        									wpCreateElem("label", null, "Width "),
        									wpCreateElem("div", { class: "embedInputCont" },
        										wpCreateElem("input", {
									            	type: "text",
									            	id: "formWidth",
									            	placeholder: "100",
									            	onInput: allowOnlyNumbers
					          					}),
					          					wpCreateElem("div", { class: "embedInputPer" },
					          						wpCreateElem("i", { onClick: selectWidthUnit, size_symbol: "px" }, "px"),
					          						wpCreateElem("i", { class: "selected", onClick: selectWidthUnit, size_symbol: "%" }, "%")
					          					)
        									)
        								),
        								autoHeightCBDiv,
					      				wpCreateElem("span",
					        				{
					        					id: "formHeightDiv",
					        					style: { display: "none" }
					        				},
					        				wpCreateElem("label", null, "Height "),
					        				wpCreateElem("div", { class: "embedInputCont" },
					        					wpCreateElem("input", {
					            					type: "text",
					            					id: "formHeight",
					            					class: "formHeight",
					            					placeholder: "600",
					            					onInput: allowOnlyNumbers
					          					}),
					          					wpCreateElem("div", { class: "embedInputPer" },
					          						wpCreateElem("i", { size_symbol: "px" }, "px")
					          					)
					        				)
					        			)
    								)),
    								wpCreateElem("div", { class: "embedFormDivider" }),
									urlParamsCBDiv,
									urlParamDiv,
								   wpCreateElem("div",{
								   		class: "zf-wb-errorCont",
								   		id: "paramError",
								    	style: {display:'none'}
								   },wpCreateElem("p", null,"Parameters should contain only alphanumeric characters, underscore, and hyphen."))
								   ),
    								wpCreateElem("div", { class: "connFormFooter" },
    									wpCreateElem("button", { class: "greenBtnNew", onClick: zf_block_embed },
    										wpCreateElem("em", { elem: "loadingImgElem", class: "newBtnLoader", style: { display: "none" } }),
    										"Embed Form"
    									)
    								)
							);
  		return wpCreateElem("div", 
	  				blockProps,
	  				wpCreateElem("link", 
	  					{
	  						href: zohoFormsBlock.blockCSS,
	  						rel: "stylesheet"
	  					}
	  				),
	  				wpCreateElem("div", { class: "connFormCont" },
	  					wpCreateElem("div", null,
	  						wpCreateElem("div", { class: "connFormHeader" },
	  							wpCreateElem("i", null,
	  								wpCreateElem("img", { src: zohoFormsBlock.zohoFormsIcon })
	  							),
	  							wpCreateElem("h4", null, "Zoho Forms")
	  						)
	  					),
		  				embedActionDiv
	  				),
	  				wpCreateElem("div", { id: "blockEditShortCodeDiv", style: { display: "none" } })
  				);
  	}, //End of edit function
  	save:function(props){
  		return wpCreateElem("div", wp.blockEditor.useBlockProps.save(), props.attributes.zf_short_code)
  	}, //End of save function
  	deprecated: [
  		{
  			attributes: zohoFormsAttributes,
  			save: function(props){
  				return wpCreateElem("div", null, props.attributes.zf_short_code)
  			}
  		}
  	]
})