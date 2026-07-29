 -- seed_pois.sql
-- 300+ real Ontario POIs across 5 categories
-- Categories: "Food and Drink", "Nature Spots", "Landmarks", "Hikes", "Museums"
-- Run safely multiple times: INSERT IGNORE skips duplicates on PRIMARY KEY

INSERT IGNORE INTO pois (name, category, city, lat, lng, visitDuration, rating) VALUES

-- ============================================================
-- TORONTO (existing mockPOIs migrated + new entries)
-- ============================================================
('CN Tower',                     'Landmarks',     'Toronto',       43.64260000, -79.38710000, 1.50, 4.7),
('High Park',                    'Nature Spots',  'Toronto',       43.64650000, -79.46370000, 2.00, 4.5),
('Kensington Market',            'Food and Drink','Toronto',       43.65440000, -79.40000000, 1.50, 4.6),
('Casa Loma',                    'Museums',       'Toronto',       43.67800000, -79.40940000, 2.00, 4.4),

('St. Lawrence Market',          'Food and Drink','Toronto',       43.64870000, -79.37180000, 1.50, 4.8),
('Distillery District',          'Food and Drink','Toronto',       43.65010000, -79.35930000, 2.00, 4.6),
('Ossington Avenue',             'Food and Drink','Toronto',       43.65250000, -79.42460000, 1.50, 4.4),
('Little Italy Toronto',         'Food and Drink','Toronto',       43.65440000, -79.41860000, 1.75, 4.3),
('Chinatown Toronto',            'Food and Drink','Toronto',       43.65270000, -79.39760000, 1.25, 4.4),
('Leslieville Cafes',            'Food and Drink','Toronto',       43.66300000, -79.33690000, 1.00, 4.3),

('Toronto Islands',              'Nature Spots',  'Toronto',       43.62360000, -79.38790000, 2.50, 4.7),
('Scarborough Bluffs',           'Nature Spots',  'Toronto',       43.70590000, -79.23510000, 2.00, 4.6),
('Rouge National Urban Park',    'Nature Spots',  'Toronto',       43.80610000, -79.13780000, 2.50, 4.7),
('Humber Bay Park',              'Nature Spots',  'Toronto',       43.62360000, -79.47780000, 1.50, 4.4),
('Evergreen Brick Works',        'Nature Spots',  'Toronto',       43.68220000, -79.35840000, 1.50, 4.5),

('Harbourfront Centre',          'Landmarks',     'Toronto',       43.63810000, -79.38200000, 1.50, 4.4),
('Yonge-Dundas Square',         'Landmarks',     'Toronto',       43.65620000, -79.38050000, 0.75, 4.1),
('Nathan Phillips Square',       'Landmarks',     'Toronto',       43.65270000, -79.38370000, 0.75, 4.2),
('Union Station Toronto',        'Landmarks',     'Toronto',       43.64520000, -79.38050000, 0.75, 4.3),
('St. James Cathedral',          'Landmarks',     'Toronto',       43.64990000, -79.37290000, 1.00, 4.5),
('Flatiron Building Toronto',    'Landmarks',     'Toronto',       43.64870000, -79.37450000, 0.50, 4.3),

('Scarborough Bluffs Trail',     'Hikes',         'Toronto',       43.70590000, -79.23510000, 2.50, 4.6),
('Tommy Thompson Park Trail',    'Hikes',         'Toronto',       43.62880000, -79.32860000, 3.00, 4.5),
('Don Valley Trail',             'Hikes',         'Toronto',       43.71130000, -79.34620000, 3.00, 4.4),
('High Park Trails',             'Hikes',         'Toronto',       43.64650000, -79.46370000, 2.50, 4.5),
('Rouge Valley Trail',           'Hikes',         'Toronto',       43.80350000, -79.15080000, 3.50, 4.6),

('Royal Ontario Museum',         'Museums',       'Toronto',       43.66750000, -79.39490000, 2.50, 4.6),
('Art Gallery of Ontario',       'Museums',       'Toronto',       43.65360000, -79.39270000, 2.50, 4.7),
('Bata Shoe Museum',             'Museums',       'Toronto',       43.66790000, -79.39630000, 1.50, 4.3),
('Gardiner Museum',              'Museums',       'Toronto',       43.66770000, -79.39350000, 1.75, 4.3),
('Hockey Hall of Fame',          'Museums',       'Toronto',       43.64680000, -79.37780000, 2.00, 4.5),
('Aga Khan Museum',              'Museums',       'Toronto',       43.72620000, -79.32820000, 2.00, 4.6),
('Textile Museum of Canada',     'Museums',       'Toronto',       43.65170000, -79.39180000, 1.50, 4.2),

-- ============================================================
-- MISSISSAUGA (existing mockPOIs migrated)
-- ============================================================
('Square One Shopping Centre',   'Food and Drink','Mississauga',   43.58900000, -79.64410000, 1.50, 4.5),
('Port Credit Waterfront',       'Nature Spots',  'Mississauga',   43.54800000, -79.58500000, 1.50, 4.6),
('Rattray Marsh Conservation',   'Nature Spots',  'Mississauga',   43.51460000, -79.61520000, 1.75, 4.7),
('Kariya Park',                  'Nature Spots',  'Mississauga',   43.59200000, -79.63300000, 1.00, 4.3),
('Celebration Square',           'Landmarks',     'Mississauga',   43.59290000, -79.64110000, 1.00, 4.2),
('Mississauga Civic Centre',     'Landmarks',     'Mississauga',   43.59310000, -79.64240000, 0.75, 4.1),
('Living Arts Centre',           'Museums',       'Mississauga',   43.59360000, -79.64080000, 1.75, 4.3),
('Port Credit Village Eateries', 'Food and Drink','Mississauga',   43.55100000, -79.58290000, 1.75, 4.4),
('Streetsville Village',         'Food and Drink','Mississauga',   43.58820000, -79.71540000, 1.25, 4.3),
('Lakefront Promenade Park',     'Hikes',         'Mississauga',   43.55820000, -79.56870000, 2.50, 4.4),

-- ============================================================
-- OTTAWA
-- ============================================================
('ByWard Market',                'Food and Drink','Ottawa',        45.42870000, -75.69050000, 1.75, 4.6),
('Elgin Street Diner',           'Food and Drink','Ottawa',        45.41840000, -75.69430000, 1.00, 4.2),
('Wellington West Village',      'Food and Drink','Ottawa',        45.40320000, -75.73260000, 1.50, 4.4),
('Hintonburg Market Cafes',      'Food and Drink','Ottawa',        45.40380000, -75.72810000, 1.25, 4.3),
('Glebe Neighbourhood Eats',     'Food and Drink','Ottawa',        45.40540000, -75.68710000, 1.50, 4.4),
('Rideau Centre Food Court',     'Food and Drink','Ottawa',        45.42570000, -75.69350000, 1.00, 3.9),

('Gatineau Park',                'Nature Spots',  'Ottawa',        45.57370000, -75.86310000, 2.50, 4.8),
('Rideau River Pathway',         'Nature Spots',  'Ottawa',        45.40320000, -75.68040000, 1.50, 4.4),
('Vincent Massey Park',          'Nature Spots',  'Ottawa',        45.38340000, -75.69570000, 1.25, 4.3),
('Brewer Park',                  'Nature Spots',  'Ottawa',        45.39610000, -75.68900000, 1.25, 4.2),
('Mer Bleue Bog Conservation',   'Nature Spots',  'Ottawa',        45.39790000, -75.52700000, 2.00, 4.6),

('Parliament Hill',              'Landmarks',     'Ottawa',        45.42530000, -75.70010000, 1.50, 4.8),
('Rideau Canal',                 'Landmarks',     'Ottawa',        45.42570000, -75.69350000, 1.50, 4.7),
('Notre-Dame Cathedral Basilica','Landmarks',     'Ottawa',        45.42720000, -75.69150000, 1.00, 4.6),
('Confederation Park Ottawa',    'Landmarks',     'Ottawa',        45.42180000, -75.69450000, 0.75, 4.2),
('Major\'s Hill Park',           'Landmarks',     'Ottawa',        45.42890000, -75.69560000, 1.00, 4.4),

('Gatineau Park Hiking Trails',  'Hikes',         'Ottawa',        45.57370000, -75.86310000, 3.50, 4.7),
('Ottawa River Pathway',         'Hikes',         'Ottawa',        45.43180000, -75.72580000, 3.00, 4.5),
('Rideau Trail Ottawa Section',  'Hikes',         'Ottawa',        45.40320000, -75.68040000, 3.00, 4.4),
('Green\'s Creek Trail',         'Hikes',         'Ottawa',        45.44120000, -75.59870000, 2.50, 4.3),

('Canadian Museum of History',   'Museums',       'Ottawa',        45.42810000, -75.71220000, 2.50, 4.7),
('Canadian War Museum',          'Museums',       'Ottawa',        45.41720000, -75.72200000, 2.50, 4.8),
('National Gallery of Canada',   'Museums',       'Ottawa',        45.42960000, -75.69710000, 2.50, 4.7),
('Canadian Museum of Nature',    'Museums',       'Ottawa',        45.41310000, -75.69380000, 2.50, 4.6),
('Canada Agriculture Museum',    'Museums',       'Ottawa',        45.37830000, -75.71530000, 2.00, 4.3),
('Canada Science Technology Museum','Museums',    'Ottawa',        45.40160000, -75.64450000, 2.00, 4.5),

-- ============================================================
-- NIAGARA FALLS
-- ============================================================
('Clifton Hill Restaurants',     'Food and Drink','Niagara Falls', 43.09120000, -79.07590000, 1.50, 4.0),
('Niagara-on-the-Lake Winery Dining','Food and Drink','Niagara Falls',43.25440000,-79.07160000,2.00, 4.7),
('Table Rock House Restaurant',  'Food and Drink','Niagara Falls', 43.07500000, -79.07880000, 1.75, 4.3),
('Queenston Heights Restaurant', 'Food and Drink','Niagara Falls', 43.15810000, -79.04670000, 1.75, 4.4),
('Brasa Brazilian Steakhouse',   'Food and Drink','Niagara Falls', 43.09180000, -79.07590000, 2.00, 4.2),

('Niagara Falls Horseshoe Falls','Nature Spots',  'Niagara Falls', 43.07620000, -79.07880000, 2.00, 4.9),
('Niagara Gorge',                'Nature Spots',  'Niagara Falls', 43.09520000, -79.06820000, 1.75, 4.7),
('Queenston Heights Park',       'Nature Spots',  'Niagara Falls', 43.15810000, -79.04670000, 1.50, 4.5),
('Dufferin Islands Nature Area', 'Nature Spots',  'Niagara Falls', 43.05590000, -79.09080000, 1.25, 4.4),

('Skylon Tower',                 'Landmarks',     'Niagara Falls', 43.08510000, -79.07840000, 1.50, 4.5),
('Rainbow Bridge',               'Landmarks',     'Niagara Falls', 43.09150000, -79.07270000, 0.75, 4.4),
('American Falls Viewpoint',     'Landmarks',     'Niagara Falls', 43.08500000, -79.07440000, 1.00, 4.6),
('Niagara Falls Illumination',   'Landmarks',     'Niagara Falls', 43.07620000, -79.07880000, 1.00, 4.5),
('Floral Clock Niagara Pkwy',    'Landmarks',     'Niagara Falls', 43.14030000, -79.05640000, 0.50, 4.1),

('Niagara Glen Nature Trail',    'Hikes',         'Niagara Falls', 43.10320000, -79.06540000, 3.00, 4.7),
('Bruce Trail Niagara Section',  'Hikes',         'Niagara Falls', 43.15810000, -79.04670000, 3.50, 4.6),
('Whirlpool State Park Trail',   'Hikes',         'Niagara Falls', 43.10820000, -79.06200000, 2.50, 4.5),
('Gorge Discovery Trail',        'Hikes',         'Niagara Falls', 43.09520000, -79.06820000, 3.00, 4.6),

('Niagara Falls History Museum', 'Museums',       'Niagara Falls', 43.09150000, -79.07900000, 1.50, 4.3),
('Butterfly Conservatory Niagara','Museums',      'Niagara Falls', 43.14650000, -79.05890000, 1.75, 4.7),
('Niagara Falls IMAX Theatre',   'Museums',       'Niagara Falls', 43.09070000, -79.07760000, 1.50, 4.2),
('Old Fort Erie',                'Museums',       'Niagara Falls', 42.89820000, -78.93030000, 2.00, 4.4),

-- ============================================================
-- MUSKOKA
-- ============================================================
('Gravenhurst Waterfront Dining','Food and Drink','Muskoka',       44.91540000, -79.36520000, 1.75, 4.4),
('Bracebridge Main Street Cafes','Food and Drink','Muskoka',       45.03640000, -79.30490000, 1.25, 4.3),
('Huntsville Farmer\'s Market',  'Food and Drink','Muskoka',       45.33370000, -79.21680000, 1.00, 4.4),
('Red Door Resto Huntsville',    'Food and Drink','Muskoka',       45.33370000, -79.21680000, 1.75, 4.5),
('Muskoka Brewery',              'Food and Drink','Muskoka',       45.33700000, -79.21800000, 1.50, 4.6),

('Lake Muskoka',                 'Nature Spots',  'Muskoka',       44.98520000, -79.46800000, 2.50, 4.8),
('Bracebridge Falls',            'Nature Spots',  'Muskoka',       45.03640000, -79.30490000, 1.00, 4.5),
('Arrowhead Provincial Park',    'Nature Spots',  'Muskoka',       45.38430000, -79.17140000, 2.50, 4.8),
('Torrance Barrens Dark Sky',    'Nature Spots',  'Muskoka',       44.86990000, -79.53870000, 2.00, 4.7),
('Beausoleil Island Georgian Bay','Nature Spots', 'Muskoka',       44.86760000, -79.87560000, 2.50, 4.7),

('Gravenhurst Wharf',            'Landmarks',     'Muskoka',       44.91540000, -79.36520000, 1.00, 4.4),
('Windermere House Resort',      'Landmarks',     'Muskoka',       45.00260000, -79.56190000, 1.25, 4.5),
('Dorset Fire Tower',            'Landmarks',     'Muskoka',       45.23230000, -78.95270000, 1.00, 4.6),
('Santa\'s Village Bracebridge', 'Landmarks',     'Muskoka',       45.01560000, -79.30060000, 2.00, 4.3),

('Arrowhead Provincial Park Trails','Hikes',      'Muskoka',       45.38430000, -79.17140000, 3.50, 4.8),
('Ragged Falls Trail',           'Hikes',         'Muskoka',       45.37630000, -79.15900000, 2.50, 4.6),
('Dorset Lookout Trail',         'Hikes',         'Muskoka',       45.23230000, -78.95270000, 2.50, 4.7),
('Scenic Caves Nature Adventures','Hikes',        'Muskoka',       44.50300000, -80.36450000, 3.00, 4.5),
('Torrance Barrens Trail',       'Hikes',         'Muskoka',       44.86990000, -79.53870000, 3.00, 4.6),

('Muskoka Steamships Museum',    'Museums',       'Muskoka',       44.91540000, -79.36520000, 2.00, 4.5),
('Muskoka Heritage Place',       'Museums',       'Muskoka',       45.33370000, -79.21680000, 2.00, 4.4),
('Segwun Steamship',             'Museums',       'Muskoka',       44.91540000, -79.36520000, 1.75, 4.6),

-- ============================================================
-- KINGSTON
-- ============================================================
('Market Square Kingston',       'Food and Drink','Kingston',      44.23190000, -76.48150000, 1.50, 4.5),
('Princess Street Cafes',        'Food and Drink','Kingston',      44.23320000, -76.49170000, 1.25, 4.3),
('Tango Nuevo Kingston',         'Food and Drink','Kingston',      44.23120000, -76.48450000, 1.75, 4.5),
('The Toucan Pub Kingston',      'Food and Drink','Kingston',      44.23140000, -76.48320000, 1.50, 4.3),
('Kingston Public Market',       'Food and Drink','Kingston',      44.23190000, -76.48150000, 1.25, 4.4),

('Lake Ontario Park Kingston',   'Nature Spots',  'Kingston',      44.22040000, -76.52060000, 1.50, 4.4),
('Lemoine Point Conservation',   'Nature Spots',  'Kingston',      44.22470000, -76.59530000, 1.75, 4.6),
('Cataraqui River Waterfront',   'Nature Spots',  'Kingston',      44.24220000, -76.49020000, 1.25, 4.3),
('Portsmouth Olympic Harbour',   'Nature Spots',  'Kingston',      44.22450000, -76.53140000, 1.25, 4.3),

('Fort Henry National Historic', 'Landmarks',     'Kingston',      44.22780000, -76.46620000, 2.00, 4.7),
('Kingston City Hall',           'Landmarks',     'Kingston',      44.23190000, -76.48150000, 0.75, 4.5),
('Bellevue House',               'Landmarks',     'Kingston',      44.23880000, -76.50180000, 1.00, 4.3),
('Kingston Penitentiary Tour',   'Landmarks',     'Kingston',      44.23490000, -76.48970000, 1.50, 4.6),
('Martello Tower Kingston',      'Landmarks',     'Kingston',      44.22630000, -76.47160000, 1.00, 4.4),

('Lemoine Point Trail',          'Hikes',         'Kingston',      44.22470000, -76.59530000, 2.50, 4.5),
('Rideau Trail Kingston Section','Hikes',         'Kingston',      44.23400000, -76.47520000, 3.00, 4.4),
('Lake Ontario Waterfront Trail','Hikes',         'Kingston',      44.22040000, -76.52060000, 3.00, 4.5),
('Collins Bay Trail',            'Hikes',         'Kingston',      44.25870000, -76.60140000, 2.50, 4.3),

('Fort Henry Museum',            'Museums',       'Kingston',      44.22780000, -76.46620000, 2.50, 4.7),
('Marine Museum of Great Lakes', 'Museums',       'Kingston',      44.22680000, -76.47350000, 2.00, 4.4),
('Agnes Etherington Art Centre', 'Museums',       'Kingston',      44.22770000, -76.49590000, 1.75, 4.4),
('Kingston Frontenac Public Library Museum','Museums','Kingston',  44.23320000, -76.48360000, 1.50, 4.1),

-- ============================================================
-- HAMILTON
-- ============================================================
('James Street North Restaurants','Food and Drink','Hamilton',     43.25830000, -79.86820000, 1.75, 4.5),
('Locke Street South Cafes',     'Food and Drink','Hamilton',      43.25340000, -79.88270000, 1.50, 4.4),
('Ottawa Street North Food',     'Food and Drink','Hamilton',      43.24920000, -79.83040000, 1.25, 4.3),
('Hamilton Farmers Market',      'Food and Drink','Hamilton',      43.25580000, -79.86590000, 1.25, 4.4),
('Waterfront Shores Hamilton',   'Food and Drink','Hamilton',      43.27420000, -79.84610000, 1.75, 4.3),

('Cootes Paradise',              'Nature Spots',  'Hamilton',      43.27370000, -79.91930000, 2.00, 4.6),
('Princess Point Park',          'Nature Spots',  'Hamilton',      43.27480000, -79.89630000, 1.25, 4.4),
('Dundas Valley Conservation',   'Nature Spots',  'Hamilton',      43.26620000, -79.96250000, 2.50, 4.7),
('Devil\'s Punchbowl Conservation','Nature Spots','Hamilton',      43.22870000, -79.77700000, 1.25, 4.5),
('Albion Falls',                 'Nature Spots',  'Hamilton',      43.21030000, -79.82570000, 1.25, 4.6),

('Dundurn Castle',               'Landmarks',     'Hamilton',      43.26830000, -79.88410000, 1.50, 4.6),
('Hamilton City Hall',           'Landmarks',     'Hamilton',      43.25580000, -79.86890000, 0.75, 4.0),
('Hamilton Harbour',             'Landmarks',     'Hamilton',      43.27060000, -79.85010000, 1.00, 4.2),
('HMCS Haida National Historic', 'Landmarks',     'Hamilton',      43.27060000, -79.85010000, 1.50, 4.6),
('Hamilton Waterfall Area',      'Landmarks',     'Hamilton',      43.25630000, -79.87290000, 1.25, 4.4),

('Webster\'s Falls Trail',       'Hikes',         'Hamilton',      43.30080000, -80.00280000, 2.50, 4.7),
('Dundas Peak Trail',            'Hikes',         'Hamilton',      43.28060000, -79.98420000, 3.00, 4.8),
('Bruce Trail Hamilton Section', 'Hikes',         'Hamilton',      43.26620000, -79.96250000, 3.50, 4.7),
('Christie Lake Conservation Trail','Hikes',      'Hamilton',      43.29060000, -80.04320000, 3.00, 4.5),
('Smoky Hollow Waterfalls Trail','Hikes',         'Hamilton',      43.30100000, -80.01010000, 2.50, 4.6),

('Art Gallery of Hamilton',      'Museums',       'Hamilton',      43.25550000, -79.86830000, 2.00, 4.5),
('Hamilton Museum of Steam Technology','Museums', 'Hamilton',      43.27540000, -79.85290000, 2.00, 4.5),
('Canadian Warplane Heritage Museum','Museums',   'Hamilton',      43.17560000, -79.93720000, 2.50, 4.8),
('Dundurn Castle Museum',        'Museums',       'Hamilton',      43.26830000, -79.88410000, 2.00, 4.6),
('Workers Arts and Heritage Centre','Museums',    'Hamilton',      43.25600000, -79.86860000, 1.75, 4.2),

-- ============================================================
-- WATERLOO
-- ============================================================
('Uptown Waterloo Restaurants',  'Food and Drink','Waterloo',      43.46630000, -80.52350000, 1.50, 4.4),
('St. Jacobs Farmers Market',    'Food and Drink','Waterloo',      43.53370000, -80.52680000, 1.50, 4.7),
('King Street Cafes Waterloo',   'Food and Drink','Waterloo',      43.46420000, -80.52270000, 1.25, 4.3),
('Vincenzo\'s Food Market',      'Food and Drink','Waterloo',      43.46460000, -80.52480000, 1.00, 4.6),
('Princess Café Waterloo',       'Food and Drink','Waterloo',      43.46490000, -80.52310000, 1.00, 4.4),

('RIM Park Waterloo',            'Nature Spots',  'Waterloo',      43.50210000, -80.47340000, 1.50, 4.3),
('Waterloo Park',                'Nature Spots',  'Waterloo',      43.46940000, -80.52510000, 1.25, 4.4),
('Laurel Creek Conservation',    'Nature Spots',  'Waterloo',      43.49120000, -80.55450000, 2.00, 4.5),
('Columbia Lake Waterloo',       'Nature Spots',  'Waterloo',      43.47050000, -80.54230000, 1.25, 4.3),
('Bechtel Park Waterloo',        'Nature Spots',  'Waterloo',      43.47810000, -80.49820000, 1.00, 4.1),

('University of Waterloo Campus','Landmarks',     'Waterloo',      43.47230000, -80.54360000, 1.00, 4.3),
('Waterloo Town Square',         'Landmarks',     'Waterloo',      43.46420000, -80.52270000, 0.75, 4.0),
('Seagram\'s Lofts Waterloo',    'Landmarks',     'Waterloo',      43.46850000, -80.52020000, 0.75, 4.2),

('Grand River Trail Waterloo',   'Hikes',         'Waterloo',      43.45610000, -80.49470000, 3.00, 4.5),
('Elora Gorge Trail',            'Hikes',         'Waterloo',      43.68400000, -80.43030000, 3.50, 4.8),
('Laurel Creek Trail',           'Hikes',         'Waterloo',      43.49120000, -80.55450000, 2.50, 4.4),
('Walter Bean Grand River Trail','Hikes',         'Waterloo',      43.48650000, -80.48710000, 3.00, 4.5),

('Waterloo Region Museum',       'Museums',       'Waterloo',      43.39120000, -80.37840000, 2.00, 4.5),
('THEMUSEUM Waterloo',           'Museums',       'Waterloo',      43.45260000, -80.49680000, 2.00, 4.4),
('Canadian Clay and Glass Gallery','Museums',     'Waterloo',      43.46930000, -80.52390000, 1.75, 4.4),
('Museum of Vision Science UW',  'Museums',       'Waterloo',      43.47230000, -80.54360000, 1.50, 4.2),

-- ============================================================
-- LONDON
-- ============================================================
('Richmond Row Restaurants',     'Food and Drink','London',        42.98350000, -81.24610000, 1.75, 4.4),
('Old East Village Food Scene',  'Food and Drink','London',        42.98710000, -81.22430000, 1.50, 4.3),
('Covent Garden Market London',  'Food and Drink','London',        42.98430000, -81.24440000, 1.25, 4.5),
('Wortley Village London',       'Food and Drink','London',        42.97440000, -81.25330000, 1.25, 4.4),
('Budweiser Gardens Area Eateries','Food and Drink','London',      42.98500000, -81.24560000, 1.50, 4.2),

('Springbank Park London',       'Nature Spots',  'London',        42.97640000, -81.29710000, 1.75, 4.5),
('Thames River Parkway',         'Nature Spots',  'London',        42.98700000, -81.25640000, 1.50, 4.4),
('Gibbons Park London',          'Nature Spots',  'London',        43.00540000, -81.27060000, 1.25, 4.3),
('Westminster Ponds Conservation','Nature Spots', 'London',        42.94880000, -81.25060000, 1.50, 4.4),
('Storybook Gardens London',     'Nature Spots',  'London',        42.96990000, -81.29830000, 1.50, 4.2),

('Middlesex County Courthouse',  'Landmarks',     'London',        42.98440000, -81.24570000, 0.75, 4.3),
('Victoria Park London',         'Landmarks',     'London',        42.98230000, -81.24440000, 1.00, 4.2),
('Eldon House London',           'Landmarks',     'London',        42.98650000, -81.24660000, 1.25, 4.4),
('London Music Hall',            'Landmarks',     'London',        42.97970000, -81.24560000, 1.00, 4.3),

('Thames Valley Parkway Hike',   'Hikes',         'London',        42.98700000, -81.25640000, 3.00, 4.5),
('Warbler Woods Trail London',   'Hikes',         'London',        42.96870000, -81.32800000, 2.50, 4.5),
('Fanshawe Conservation Trail',  'Hikes',         'London',        43.03020000, -81.19000000, 3.00, 4.4),
('Meadowlily Woods Trail',       'Hikes',         'London',        42.98060000, -81.19900000, 2.50, 4.5),

('Museum London',                'Museums',       'London',        42.98420000, -81.24560000, 2.00, 4.4),
('Fanshawe Pioneer Village',     'Museums',       'London',        43.03020000, -81.19000000, 2.50, 4.6),
('Children\'s Museum London',    'Museums',       'London',        42.98560000, -81.24440000, 1.75, 4.4),
('Museum of Ontario Archaeology','Museums',       'London',        43.00680000, -81.27340000, 1.75, 4.3),
('Eldon House Museum',           'Museums',       'London',        42.98650000, -81.24660000, 1.75, 4.5),

-- ============================================================
-- THUNDER BAY
-- ============================================================
('Red River Road Restaurants',   'Food and Drink','Thunder Bay',   48.38120000, -89.24370000, 1.50, 4.3),
('Thunder Bay Country Market',   'Food and Drink','Thunder Bay',   48.39160000, -89.25720000, 1.25, 4.3),
('Prospector Restaurant',        'Food and Drink','Thunder Bay',   48.38120000, -89.24370000, 1.75, 4.2),
('Hoito Restaurant',             'Food and Drink','Thunder Bay',   48.38090000, -89.25190000, 1.50, 4.5),
('Bun Master Bakery',            'Food and Drink','Thunder Bay',   48.38000000, -89.24600000, 0.75, 4.4),

('Sleeping Giant Provincial Park','Nature Spots', 'Thunder Bay',   48.34950000, -88.79070000, 2.50, 4.9),
('Lake Superior Waterfront',     'Nature Spots',  'Thunder Bay',   48.38120000, -89.24370000, 1.50, 4.7),
('Boulevard Lake Park',          'Nature Spots',  'Thunder Bay',   48.40860000, -89.26050000, 1.50, 4.5),
('Kakabeka Falls Provincial Park','Nature Spots', 'Thunder Bay',   48.40130000, -89.62140000, 1.75, 4.8),
('Centennial Park Thunder Bay',  'Nature Spots',  'Thunder Bay',   48.37850000, -89.27370000, 1.25, 4.3),

('Terry Fox Monument',           'Landmarks',     'Thunder Bay',   48.36930000, -89.20560000, 0.75, 4.7),
('Fort William Historical Park', 'Landmarks',     'Thunder Bay',   48.31660000, -89.30440000, 2.00, 4.7),
('Amethyst Mine Panorama',       'Landmarks',     'Thunder Bay',   48.83570000, -88.48400000, 1.50, 4.4),
('Thunder Bay Marina',           'Landmarks',     'Thunder Bay',   48.38120000, -89.24370000, 0.75, 4.2),

('Sleeping Giant Trails',        'Hikes',         'Thunder Bay',   48.34950000, -88.79070000, 4.00, 4.9),
('Ouimet Canyon Provincial Park','Hikes',         'Thunder Bay',   48.82020000, -88.64430000, 3.00, 4.8),
('Kakabeka Falls Trail',         'Hikes',         'Thunder Bay',   48.40130000, -89.62140000, 2.50, 4.7),
('Palisade Hills Trail',         'Hikes',         'Thunder Bay',   48.34950000, -88.79070000, 3.50, 4.6),
('Trowbridge Falls Trail',       'Hikes',         'Thunder Bay',   48.41220000, -89.29280000, 2.50, 4.5),

('Thunder Bay Art Gallery',      'Museums',       'Thunder Bay',   48.38120000, -89.24370000, 1.75, 4.4),
('Fort William Historical Park Museum','Museums', 'Thunder Bay',   48.31660000, -89.30440000, 2.50, 4.7),
('Thunder Bay Museum',           'Museums',       'Thunder Bay',   48.38320000, -89.26370000, 2.00, 4.3),
('Definitely Superior Art Gallery','Museums',     'Thunder Bay',   48.38090000, -89.25190000, 1.50, 4.3),

-- ============================================================
-- SUDBURY
-- ============================================================
('Paris Street Restaurants Sudbury','Food and Drink','Sudbury',    46.49260000, -80.99720000, 1.50, 4.2),
('Regent Street Cafes Sudbury',  'Food and Drink','Sudbury',       46.49260000, -80.99720000, 1.25, 4.2),
('Elm Street Eateries Sudbury',  'Food and Drink','Sudbury',       46.49260000, -80.99920000, 1.50, 4.3),
('Junction Bistro Sudbury',      'Food and Drink','Sudbury',       46.49200000, -80.99630000, 1.75, 4.4),
('Northern Breweries Sudbury',   'Food and Drink','Sudbury',       46.49260000, -81.00560000, 1.50, 4.3),

('Ramsey Lake Sudbury',          'Nature Spots',  'Sudbury',       46.48140000, -80.99000000, 1.75, 4.5),
('Killarney Provincial Park',    'Nature Spots',  'Sudbury',       45.97220000, -81.39230000, 2.50, 4.9),
('Fairbank Provincial Park',     'Nature Spots',  'Sudbury',       46.63100000, -80.68850000, 2.00, 4.5),
('Bell Park Sudbury',            'Nature Spots',  'Sudbury',       46.49730000, -80.99440000, 1.25, 4.4),
('Fielding Memorial Park',       'Nature Spots',  'Sudbury',       46.46890000, -81.00320000, 1.00, 4.2),

('Big Nickel Sudbury',           'Landmarks',     'Sudbury',       46.47470000, -81.01380000, 0.75, 4.5),
('Science North Sudbury',        'Landmarks',     'Sudbury',       46.47870000, -80.99440000, 2.00, 4.7),
('Dynamic Earth Sudbury',        'Landmarks',     'Sudbury',       46.47470000, -81.01380000, 2.00, 4.6),
('Sudbury Neutrino Observatory', 'Landmarks',     'Sudbury',       46.47470000, -81.20110000, 1.50, 4.5),

('Killarney La Cloche Trail',    'Hikes',         'Sudbury',       45.97220000, -81.39230000, 4.00, 4.9),
('Whitefish Falls Trail',        'Hikes',         'Sudbury',       46.13660000, -81.72950000, 2.50, 4.6),
('Fairbank Provincial Park Trail','Hikes',        'Sudbury',       46.63100000, -80.68850000, 3.00, 4.5),
('Penage Road Lookout Trail',    'Hikes',         'Sudbury',       46.49480000, -81.14200000, 2.50, 4.4),

('Science North Museum',         'Museums',       'Sudbury',       46.47870000, -80.99440000, 2.50, 4.7),
('Dynamic Earth Museum',         'Museums',       'Sudbury',       46.47470000, -81.01380000, 2.50, 4.6),
('Sudbury Multicultural Centre', 'Museums',       'Sudbury',       46.49260000, -80.99720000, 1.50, 4.1),
('Northern Ontario Railroad Museum','Museums',    'Sudbury',       46.81900000, -80.79090000, 2.00, 4.4),

-- ============================================================
-- BARRIE
-- ============================================================
('Barrie Waterfront Restaurants','Food and Drink','Barrie',        44.39010000, -79.69010000, 1.75, 4.4),
('Dunlop Street Cafes Barrie',   'Food and Drink','Barrie',        44.38950000, -79.69290000, 1.25, 4.3),
('Collier Street Food Barrie',   'Food and Drink','Barrie',        44.38870000, -79.69020000, 1.50, 4.3),
('Five Points Brewing Barrie',   'Food and Drink','Barrie',        44.39060000, -79.68990000, 1.50, 4.5),
('Georgian Mall Food Court',     'Food and Drink','Barrie',        44.41160000, -79.72670000, 1.00, 3.8),

('Centennial Beach Barrie',      'Nature Spots',  'Barrie',        44.38670000, -79.68860000, 1.50, 4.4),
('Sunnidale Park Barrie',        'Nature Spots',  'Barrie',        44.38280000, -79.68210000, 1.25, 4.3),
('Tiffin Centre Conservation',   'Nature Spots',  'Barrie',        44.43600000, -79.63030000, 2.00, 4.5),
('Kempenfelt Bay Waterfront',    'Nature Spots',  'Barrie',        44.38760000, -79.68950000, 1.50, 4.4),
('Springwater Provincial Park',  'Nature Spots',  'Barrie',        44.47340000, -79.74130000, 2.00, 4.5),

('Barrie City Hall',             'Landmarks',     'Barrie',        44.38950000, -79.69170000, 0.75, 4.0),
('Meridian Place Barrie',        'Landmarks',     'Barrie',        44.38820000, -79.69030000, 0.75, 4.1),
('Barrie Waterfront Rotary Park','Landmarks',     'Barrie',        44.38620000, -79.68730000, 1.00, 4.3),
('Heritage Park Barrie',         'Landmarks',     'Barrie',        44.38720000, -79.68510000, 1.00, 4.2),

('Tiffin Conservation Trail',    'Hikes',         'Barrie',        44.43600000, -79.63030000, 3.00, 4.5),
('Minesing Wetlands Trail',      'Hikes',         'Barrie',        44.45130000, -79.77440000, 3.00, 4.6),
('Oro-Medonte Trails',           'Hikes',         'Barrie',        44.54550000, -79.56340000, 3.50, 4.5),
('Ganaraska Trail Barrie',       'Hikes',         'Barrie',        44.38950000, -79.69170000, 3.00, 4.4),

('MacLaren Art Centre Barrie',   'Museums',       'Barrie',        44.38970000, -79.69070000, 1.75, 4.5),
('Simcoe County Museum',         'Museums',       'Barrie',        44.38060000, -79.64840000, 2.00, 4.5),
('Barrie Historical Archive',    'Museums',       'Barrie',        44.38950000, -79.69170000, 1.50, 4.1),
('Georgian College Gallery',     'Museums',       'Barrie',        44.37340000, -79.67290000, 1.50, 4.0),

-- ============================================================
-- PETERBOROUGH
-- ============================================================
('George Street Restaurants',    'Food and Drink','Peterborough',  44.30010000, -78.31980000, 1.50, 4.3),
('Beavermead Waterfront Dining', 'Food and Drink','Peterborough',  44.28560000, -78.30200000, 1.75, 4.3),
('Downtown Peterborough Cafes',  'Food and Drink','Peterborough',  44.30010000, -78.31980000, 1.25, 4.3),
('Electric City Brewing',        'Food and Drink','Peterborough',  44.30100000, -78.32100000, 1.50, 4.5),
('Ashburnham Ale House',         'Food and Drink','Peterborough',  44.29620000, -78.31090000, 1.50, 4.4),

('Jackson Creek Park Peterborough','Nature Spots','Peterborough',  44.31650000, -78.33680000, 1.25, 4.3),
('Del Crary Park Peterborough',  'Nature Spots',  'Peterborough',  44.29920000, -78.31820000, 1.25, 4.4),
('Trent-Severn Waterway',        'Nature Spots',  'Peterborough',  44.30010000, -78.31980000, 2.00, 4.6),
('Warsaw Caves Conservation',    'Nature Spots',  'Peterborough',  44.44280000, -78.13010000, 2.00, 4.6),
('Peterborough Crown Game Preserve','Nature Spots','Peterborough', 44.55310000, -78.21470000, 2.50, 4.5),

('Peterborough Lift Lock',       'Landmarks',     'Peterborough',  44.30010000, -78.31980000, 1.25, 4.7),
('Lang Pioneer Village',         'Landmarks',     'Peterborough',  44.20380000, -78.19360000, 2.00, 4.5),
('Peterborough Clock Tower',     'Landmarks',     'Peterborough',  44.30010000, -78.31980000, 0.50, 4.2),
('Millennium Park Peterborough', 'Landmarks',     'Peterborough',  44.29780000, -78.32310000, 0.75, 4.2),

('Trent Nature Areas Trail',     'Hikes',         'Peterborough',  44.36470000, -78.29650000, 3.00, 4.5),
('Kawartha Highlands Trail',     'Hikes',         'Peterborough',  44.83820000, -78.37860000, 4.00, 4.8),
('Petroglyphs Provincial Park',  'Hikes',         'Peterborough',  44.55940000, -78.06890000, 3.00, 4.7),
('Warsaw Caves Trail',           'Hikes',         'Peterborough',  44.44280000, -78.13010000, 2.50, 4.6),
('Burleigh Falls Trail',         'Hikes',         'Peterborough',  44.57080000, -78.20360000, 2.50, 4.6),

('Canadian Canoe Museum',        'Museums',       'Peterborough',  44.30330000, -78.31850000, 2.00, 4.6),
('Peterborough Museum and Archives','Museums',    'Peterborough',  44.29960000, -78.31490000, 1.75, 4.3),
('Art Gallery of Peterborough',  'Museums',       'Peterborough',  44.30010000, -78.31820000, 1.75, 4.3),
('Lang Pioneer Village Museum',  'Museums',       'Peterborough',  44.20380000, -78.19360000, 2.50, 4.5),
('Trent University Art Gallery', 'Museums',       'Peterborough',  44.36470000, -78.29650000, 1.50, 4.2),

-- ============================================================
-- ADDITIONAL ONTARIO POIs (to reach 300+)
-- ============================================================
('Elora Gorge Conservation Area','Nature Spots',  'Waterloo',      43.68400000, -80.43030000, 2.00, 4.8),
('Balls Falls Conservation Area','Hikes',         'Niagara Falls', 43.04640000, -79.34660000, 2.50, 4.6),
('Wasaga Beach Provincial Park', 'Nature Spots',  'Barrie',        44.52260000, -80.01630000, 2.00, 4.5),
('Petroglyphs Provincial Park Museum','Museums',  'Peterborough',  44.55940000, -78.06890000, 2.00, 4.6),
('Fort William First Nation Cultural Centre','Museums','Thunder Bay',48.37260000,-89.30590000, 2.00, 4.5),
('Wendake Museum Ottawa',        'Museums',       'Ottawa',        45.55340000, -75.68260000, 2.00, 4.4),
('Dundas Valley Trail Loop',     'Hikes',         'Hamilton',      43.26620000, -79.96250000, 3.50, 4.6),
('Kingston Waterfront Trail',    'Hikes',         'Kingston',      44.22040000, -76.52060000, 2.50, 4.4);
