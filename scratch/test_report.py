import sys
import traceback
import os

sys.path.insert(0, 'backend')
import report_builder

location_info = {
    'name': 'Roorkee, Haridwar, Uttarakhand',
    'latitude': 29.8693,
    'longitude': 77.8902,
    'state': 'Uttarakhand',
    'district': 'Haridwar',
    'watershed': 'Roorkee Watershed',
    'aquifer_type': 'Quaternary Alluvial',
    'elevation': 268.0,
    'climatic_zone': 'Subtropical'
}
live_nasa = {
    'temp': 26.6,
    'rain': 1.4,
    'humidity': 79.0,
    'wind': 0.7,
    'solar': 6.0
}
live_sat = {
    'ndvi': 0.42,
    'smap_sm': 0.24,
    'grace_anom': -1.8,
    'lst': 27.8
}
forecast_info = {
    'current': 15.86,
    'pred30': 10.94,
    'pred60': 10.5,
    'pred90': 10.04,
    'pred180': 9.5,
    'pred365': 8.8
}
logo_path = os.path.abspath('logo.png')
output_filepath = os.path.abspath('scratch/test_report.docx')

try:
    report_builder.build_groundwater_prediction_docx_report(
        location_info, live_nasa, live_sat, forecast_info, 'LSTM', logo_path, output_filepath
    )
    print('SUCCESS!')
except Exception as e:
    traceback.print_exc()
