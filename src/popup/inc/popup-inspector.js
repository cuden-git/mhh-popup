/**
 * Registers block settings sidebar
 * 
 * @since 1.0.0
 */
import { useState, useEffect } from "@wordpress/element";
import { InspectorControls } from "@wordpress/block-editor";
import { PanelBody, PanelRow, ColorPalette, SelectControl } from "@wordpress/components";
import apiFetch from "@wordpress/api-fetch";
import { useSelect } from '@wordpress/data';

const PopupInspector = (props) => {
  console.log("inspector props", props);
  // State variable to hold survey results
  const [results, setResults] = useState(null);
  // Scroll percentage setting for when modal window is triggered
  const [scrollPc, setScrollPc] = useState(props.scrollTrigger);
  // Theme colour options
  const colours = [
    { name: "green", color: "#00857c" },
    { name: "purple", color: "#5e3687" },
  ];
  // The theme colour for the popup content
  const [colourScheme, setColourScheme] = useState(() => (props.colourScheme === undefined)? colours[0].name : props.colourScheme);
  //Array of page IDs to show popup on
	const [selectedPages, setSelectedPages] = useState(props.selectedPages);
  // Page options obtained from WordPress data store
	const pages = useSelect((select) => {
		let filtered, results = select('core').getEntityRecords('postType', 'page', {per_page: -1});
		console.log('pages results = ', results);
		if(results) {
			filtered = results.map(page => {return {label: page.title.rendered + ' - ' + page.id, value: page.id}});
		}

    return filtered;
	});
  // Scroll percentage trigger options
  const triggerPcOpts = [
    {'label': '0', 'value': '0'},
    {'label': '25%', 'value': 0.25},
    {'label': '50%', 'value': 0.50},
    {'label': '75%', 'value': 0.75}
  ];

  // Fetch results for popup survey when component mounts
	useEffect(() => {
    if(props.postId) {
      apiFetch({ path: "msd/v1/popup/results/" + props.postId })
      .then((response) => {
        setResults(response);
      });
    }
	}, []);

  // Fire onChange event when colourScheme, selectedPages, and scrollTrigger vars change
  useEffect(() => {
    props.onChange({ colourScheme: colourScheme, selectedPages: selectedPages, scrollTrigger: scrollPc });
  }, [colourScheme, selectedPages, scrollPc]);

  return (
    <>
      <InspectorControls>
        <PanelBody title="Colour scheme">
          <PanelRow>
            <ColorPalette
              colors={colours}
              disableCustomColors={true}
              value={colours.find((item) => colourScheme === item.name).color}
              clearable={false}
              asButtons={true}
              onChange={(colour) => {
                let selected = colours.find((item) => colour === item.color);
                setColourScheme(selected.name);
              }}
            />
          </PanelRow>
        </PanelBody>
				{pages && (
          <PanelBody title="Pages">
            <PanelRow>
							<SelectControl
								multiple
								label="Select pages"
								value={ selectedPages }
								options={ pages }
								onChange={ ( pages ) => {
									setSelectedPages(pages);
								} }
								__nextHasNoMarginBottom
							/>
            </PanelRow>
          </PanelBody>
        )}
        <PanelBody title="Triggers">
          <PanelRow>
          <SelectControl
            label="Scroll percentage"
            value={ scrollPc }
            options={ triggerPcOpts }
            onChange={ ( val ) => {
              setScrollPc(parseFloat(val));
            } }
            __nextHasNoMarginBottom
          />
          </PanelRow>
        </PanelBody>
        {results && (
          <PanelBody title="Results">
            <PanelRow>
              <ul>
                {Object.keys(results).map((item, index) => {
                  return (
                    <li key={index}>
                      {results[item].label + ": " + results[item].result}
                    </li>
                  );
                })}
              </ul>
            </PanelRow>
          </PanelBody>
        )}
      </InspectorControls>
    </>
  );
};

export default PopupInspector;
