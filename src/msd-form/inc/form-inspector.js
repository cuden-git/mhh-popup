import { useState, useEffect } from '@wordpress/element';
import {
	InspectorControls,
	useBlockProps
} from '@wordpress/block-editor';
import {
	TextControl,
	ToggleControl,
	PanelBody,
	PanelRow,
	Button
} from '@wordpress/components';

const FormInspector = (props) => {
	const [optLabel, setOptLabel] = useState('');
	const [optValue, setOptValue] = useState('');
	const [opts, setOpts] = useState(props.opts);
	const [btnLabel, setBtnLabel] = useState(props.btnLabel);
	const blockProps = useBlockProps();
	const btnHandler = () => {
		let radioData = {'label': optLabel, 'value' : optValue};
		let newOpts = [...opts, radioData];

		if(optLabel !== '' && optValue !== '') {
			setOpts(newOpts);
			setOptValue('');
			setOptLabel('');
		}
	}
	const removeOptHandler = (optsIndex) => {
		setOpts(
			opts.filter((item, index) => index !== optsIndex)
		)
	}
	useEffect(() => {
		let inspectorChanges = {
			opts: opts,
			btnLabel: btnLabel
		}
		props.onChange({opts: opts, btnLabel: btnLabel});
	}, [opts, btnLabel]);

	return(
		<>
			<InspectorControls>
				<PanelBody title="Form radio buttons" initialOpen={ false }>
					<PanelRow className="popup__inspector-radio-vals">
					<div>
						<TextControl
							label="Add radio button value"
							value={optValue}
							onChange={ ( value ) => setOptValue( value ) }
						/>
						<TextControl
							label="Add radio button label"
							value={optLabel}
							onChange={ ( value ) => setOptLabel( value ) }
						/>
					</div>
					<Button variant='secondary' label="Add option" onClick={btnHandler}>Add option</Button>
					</PanelRow>
					<PanelRow className='popup__inspector-form-opts'>
						{opts && opts.length?
						<ul>
							{opts.map((item, index) => {
								return( 
									<li key={index}>
										{item.label}
										<Button 
											onClick={() => {
												removeOptHandler(index);
											}}
										>
											x
										</Button>
									</li>
								)
							})}
						</ul>
						: null
						}				
					</PanelRow>
				</PanelBody>
				<PanelBody title="Button label" initialOpen={ false }>
					<PanelRow>
						<TextControl
							label="Button label"
							value={btnLabel}
							onChange={ ( value ) => setBtnLabel( value ) }
						/>
					</PanelRow>
				</PanelBody>
			</InspectorControls>
		</>
  )
}

export default FormInspector;
