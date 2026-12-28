"""Cards made of one detail of a bigger scene, at another hour of the day.

Each recipe says the scene, the detail (left, top and size, as shares of the scene), the hour and what goes in front.
"""

from functools import partial

from canvas import falling, flag_of, glow, hooded, scene, sprite, tint
from drawn import balloons, blackboard, capsule, envelope, orb, portrait, ribbon, train, viewfinder

HOURS = {
    "day": None,
    "dawn": ((255, 190, 140), 0.24, 1.0),
    "dusk": ((255, 150, 90), 0.34, 0.92),
    "night": ((84, 104, 190), 0.5, 0.72),
    "grey": ((150, 160, 172), 0.62, 0.92),
    "cold": ((150, 185, 230), 0.44, 0.98),
    "sick": ((165, 200, 120), 0.42, 0.9),
    "alarm": ((250, 80, 60), 0.44, 0.9),
    "dust": ((235, 190, 110), 0.5, 1.0),
    "old": ((214, 176, 120), 0.62, 0.98),
}


def crop_card(name, detail, hour="day", *extras):
    left, top, size = detail
    picture = scene(name, (left, top, left + size, top + size))
    if HOURS[hour]:
        picture = tint(picture, *HOURS[hour])
    for extra in extras:
        picture = extra(picture)
    return picture


def with_glow(centre, radius, colour, strength):
    return lambda picture: glow(picture, centre, radius, colour, strength)


def with_sprite(*where, **look):
    return lambda picture: sprite(picture, *where, **look)


def with_falling(*what, **how):
    return lambda picture: falling(picture, *what, **how)


def with_train(body, stripe):
    return lambda picture: train(picture, body, stripe)


def classroom(face, hour="day", doodles=True):
    picture = portrait(blackboard(doodles), face, 128, 226)
    return tint(picture, *HOURS[hour]) if HOURS[hour] else picture


SNOW = with_falling((232, 240, 255), 190, 4)
ASH = with_falling((150, 144, 140), 230, 5)
RIVAL_FLAG = flag_of((196, 44, 40), (34, 28, 36))

CROPS = {
    # The country of the living world
    "mundo_another_flag": ("event_cri_debt_011", (0.2, 0.1, 0.62), "dusk", with_sprite("cr_flag_wave_a", 196, 128, 120, recolour=RIVAL_FLAG)),
    "mundo_arrest": ("event_hist_pand_001", (0.24, 0.36, 0.56), "night", with_glow((60, 120), 150, (80, 120, 255), 0.5)),
    "mundo_candles": ("event_pol_005", (0.22, 0.38, 0.56), "dusk"),
    "mundo_curfew": ("event_cri_social_002", (0.24, 0.3, 0.52), "day"),
    "mundo_dry_river": ("eco_drought", (0.46, 0.3, 0.54), "dust"),
    "mundo_empty_beds": ("event_soc_004", (0.0, 0.2, 0.5), "dusk"),
    "mundo_empty_lot": ("event_scn_001", (0.0, 0.28, 0.5), "dawn"),
    "mundo_envelope_photo": ("event_eco_002", (0.0, 0.3, 0.7), "cold", partial(envelope, sealed=False), viewfinder),
    "mundo_from_above": ("scenario_crisis_campo_2008", (0.0, 0.3, 0.7), "sick", viewfinder),
    "mundo_knock": ("event_geo_001", (0.4, 0.3, 0.6), "day", with_glow((330, 70), 170, (255, 190, 110), 0.4)),
    "mundo_last_bus": ("scenario_rodrigazo", (0.0, 0.05, 0.6), "night"),
    "mundo_launch_pad": ("event_eco_007", (0.4, 0.02, 0.5), "dawn"),
    "mundo_mothers": ("event_scn_001", (0.5, 0.42, 0.5), "grey"),
    "mundo_no_supplies": ("scenario_crisis_campo_2008", (0.22, 0.42, 0.56), "night", with_glow((238, 150), 170, (255, 140, 50), 0.5)),
    "mundo_police_camp": ("event_session_law_004", (0.0, 0.4, 0.56), "day"),
    "mundo_prisoners": ("event_hist_mal_003", (0.02, 0.2, 0.52), "dust"),
    "mundo_ribbon": ("eco_growth", (0.12, 0.4, 0.6), "dawn", ribbon),
    "mundo_robots": ("eco_automation", (0.52, 0.24, 0.48), "cold"),
    "mundo_salt_blockade": ("eco_lithium", (0.0, 0.0, 1.0), "day", with_sprite("cr_crowd_1", -40, 282, 112)),
    "mundo_sealed_letter": ("pol_veto", (0.1, 0.2, 0.8), "dusk", envelope),
    "mundo_servers": ("eco_cyberattack", (0.0, 0.1, 0.55), "cold"),
    "mundo_soldiers_in_square": ("event_hist_prim_003", (0.36, 0.2, 0.62), "grey"),
    "mundo_truce_table": ("event_int_003", (0.16, 0.36, 0.62), "dusk"),
    "mundo_unmarked_crates": ("event_geo_004", (0.4, 0.44, 0.56), "sick"),
    "mundo_vaccines": ("event_hist_pand_003", (0.02, 0.44, 0.44), "cold"),
    "mundo_warehouse": ("int_aid", (0.56, 0.44, 0.44), "dusk"),
    "mundo_workshop": ("eco_automation", (0.0, 0.3, 0.56), "dawn"),
    "mundo_barracks_gate": ("event_scn_005", (0.2, 0.18, 0.6), "dawn"),
    "mundo_blocked_stream": ("soc_flood", (0.52, 0.42, 0.48), "sick"),
    "mundo_flooded_street": ("soc_flood", (0.0, 0.12, 0.62), "cold"),
    "mundo_broken_promise": ("event_soc_002", (0.24, 0.26, 0.5), "grey"),
    "mundo_drone_sale": ("event_int_002", (0.34, 0.2, 0.66), "dawn"),
    "mundo_drying_boots": ("event_hist_prim_003", (0.02, 0.3, 0.44), "night"),
    "mundo_lost_truck": ("event_char_sind_002", (0.54, 0.1, 0.4), "night"),
    "mundo_night_shift": ("event_pol_002", (0.0, 0.1, 0.52), "night", with_glow((90, 150), 120, (255, 170, 80), 0.6)),
    "mundo_photo_queue": ("event_new_004", (0.0, 0.42, 0.52), "dusk"),
    "mundo_ruling": ("event_con_002", (0.26, 0.3, 0.56), "day"),
    "mundo_split_meeting": ("event_pol_003", (0.04, 0.02, 0.66), "sick"),
    "mundo_crime_alarm": ("scenario_pandemia_2020", (0.0, 0.0, 0.5), "night", with_glow((210, 60), 110, (255, 60, 50), 0.7)),
    "mundo_crime_wave": ("event_scn_002", (0.0, 0.4, 0.6), "cold"),
    "mundo_robbery": ("event_pol_002", (0.5, 0.2, 0.5), "night", with_glow((330, 40), 130, (255, 190, 90), 0.6), with_sprite("cr_protester_run_a", 52, 258, 168, recolour=hooded), with_sprite("cr_protester_run_b", 330, 262, 172, recolour=hooded), with_sprite("cr_citizen_walk_a", 196, 250, 156)),
    "mundo_train_is_back": ("event_hist_kirch_001", (0.0, 0.0, 0.6), "dawn", with_train((206, 214, 222), (44, 106, 176)), with_sprite("cr_crowd_1", -20, 286, 88)),
    "mundo_station": ("scenario_commodity_boom", (0.0, 0.0, 0.6), "cold", with_train((220, 206, 176), (170, 44, 40)), with_sprite("cr_woman_walk_a", 60, 262, 104), with_sprite("cr_citizen_walk_a", 330, 266, 108)),
    # The world outside
    "mundo_bank_queue": ("event_cri_debt_008", (0.0, 0.3, 0.66), "grey"),
    "mundo_blocked_canal": ("event_cri_debt_005", (0.4, 0.2, 0.6), "dust"),
    "mundo_bread_and_ships": ("int_trade", (0.0, 0.34, 0.6), "dust"),
    "mundo_closed_clinic": ("event_scn_004", (0.42, 0.3, 0.58), "grey"),
    "mundo_consulate_vigil": ("event_scn_002", (0.06, 0.12, 0.56), "dusk"),
    "mundo_default_board": ("event_hist_corr_003", (0.0, 0.0, 0.56), "alarm"),
    "mundo_far_border": ("int_guerra_ucrania", (0.53, 0.12, 0.4), "alarm"),
    "mundo_friday_notebook": ("event_scn_007", (0.36, 0.44, 0.5), "night"),
    "mundo_friend_with_accent": ("event_int_002", (0.0, 0.0, 0.6), "night"),
    "mundo_front_page": ("event_char_per_001", (0.0, 0.1, 0.56), "day"),
    "mundo_jacket_on": ("event_char_sind_003", (0.0, 0.16, 0.56), "night"),
    "mundo_last_page": ("event_hist_prim_001", (0.3, 0.0, 0.5), "dusk"),
    "mundo_no_plates": ("event_scn_007", (0.0, 0.1, 0.5), "night"),
    "mundo_oil_sheets": ("int_conflicto_iran", (0.4, 0.36, 0.6), "dusk"),
    "mundo_old_lathe": ("event_hist_rod_002", (0.52, 0.2, 0.48), "grey"),
    "mundo_one_chair": ("event_cri_social_003", (0.14, 0.04, 0.72), "dusk"),
    "mundo_one_nurse": ("event_soc_004", (0.3, 0.2, 0.52), "cold"),
    "mundo_one_that_fails": ("event_scn_006", (0.5, 0.1, 0.5), "sick"),
    "mundo_other_palace": ("event_hist_rod_003", (0.0, 0.14, 0.5), "alarm"),
    "mundo_pump_queue": ("event_hist_rod_001", (0.0, 0.2, 0.62), "dust"),
    "mundo_recorder_at_door": ("event_cri_impeach_002", (0.5, 0.42, 0.5), "dusk"),
    "mundo_six_at_dawn": ("guerra_join", (0.0, 0.36, 0.56), "dawn"),
    "mundo_swap_market": ("event_cri_hyper_010", (0.18, 0.34, 0.64), "dusk"),
    "mundo_sweating_messenger": ("event_char_sind_003", (0.42, 0.16, 0.52), "dusk"),
    "mundo_three_flights": ("event_geo_002", (0.3, 0.0, 0.6), "sick"),
    "mundo_tied_driver": ("event_new_007", (0.0, 0.24, 0.6), "night", with_glow((262, 130), 130, (255, 130, 50), 0.6)),
    "mundo_toys_from_others": ("int_trade", (0.0, 0.0, 0.56), "night"),
    "mundo_two_suitcases": ("soc_housing", (0.2, 0.36, 0.52), "dusk"),
    "mundo_wanted_abroad": ("event_arg_006", (0.0, 0.1, 0.6), "cold"),
    "mundo_weekly_bread": ("event_eco_001", (0.2, 0.34, 0.6), "old"),
    # The bomb
    "mundo_ash_rain": ("scenario_corrida_2018", (0.38, 0.3, 0.62), "old", ASH),
    "mundo_bunker_seller": ("event_guerra_003", (0.0, 0.28, 0.5), "dusk"),
    "mundo_chalk_march": ("event_session_law_003", (0.0, 0.44, 0.56), "day"),
    "mundo_copied_plans": ("event_eco_002", (0.0, 0.4, 0.56), "cold"),
    "mundo_dead_channel": ("event_soc_005", (0.24, 0.0, 0.6), "grey"),
    "mundo_empty_shelves": ("event_soc_003", (0.46, 0.1, 0.54), "grey"),
    "mundo_erased_city": ("guerra_nuke_explosion", (0.0, 0.5, 0.5), "old", ASH),
    "mundo_false_alarm": ("guerra_nuke_threat", (0.06, 0.0, 0.94), "sick"),
    "mundo_first_shadows": ("scenario_commodity_boom", (0.0, 0.0, 0.5), "dawn"),
    "mundo_geiger_ward": ("soc_health", (0.36, 0.24, 0.56), "sick"),
    "mundo_inspectors": ("event_cri_hyper_009", (0.0, 0.14, 0.5), "cold"),
    "mundo_january_frost": ("event_hist_mal_003", (0.48, 0.1, 0.52), "cold", SNOW),
    "mundo_last_silos": ("arg_campo", (0.0, 0.18, 0.5), "grey", ASH),
    "mundo_mattress_road": ("event_arg_008", (0.0, 0.42, 0.58), "alarm"),
    "mundo_nine_chairs": ("event_int_005", (0.1, 0.0, 0.8), "night"),
    "mundo_no_sign_fence": ("event_soc_007", (0.5, 0.04, 0.5), "dust"),
    "mundo_no_sign_job": ("event_pol_002", (0.22, 0.24, 0.52), "grey"),
    "mundo_radar_room": ("event_hist_mal_002", (0.24, 0.3, 0.6), "night"),
    "mundo_red_valve": ("event_hist_cepo_002", (0.6, 0.06, 0.4), "alarm"),
    "mundo_scrap_glow": ("event_pol_002", (0.0, 0.36, 0.5), "night", with_sprite("cr_worker_b", 120, 236, 160), capsule, with_glow((302, 196), 130, (90, 200, 255), 0.6)),
    "mundo_siren_avenue": ("event_guerra_003", (0.42, 0.3, 0.58), "alarm"),
    "mundo_soup_line": ("event_cri_debt_009", (0.24, 0.3, 0.6), "old", ASH),
    "mundo_stranded_ship": ("int_trade", (0.5, 0.12, 0.5), "cold"),
    "mundo_the_sphere": ("event_hist_conv_002", (0.26, 0.1, 0.66), "cold", orb),
    "mundo_three_physicists": ("event_life_inf_001", (0.0, 0.05, 0.46), "night"),
    "mundo_two_submarines": ("malvinas", (0.0, 0.26, 0.74), "alarm"),
    "mundo_yellow_mine": ("eco_lithium", (0.0, 0.42, 0.56), "dust"),
    # Other times
    "era_black_bread": ("scenario_hyperinflation", (0.0, 0.2, 0.6), "old"),
    "era_blank_vote": ("pol_election", (0.24, 0.24, 0.6), "old"),
    "era_charter_return": ("event_hist_campo_002", (0.0, 0.3, 0.62), "old"),
    "era_factory_vote": ("event_char_sind_002", (0.14, 0.04, 0.6), "old"),
    "era_first_bonus": ("event_cri_hyper_002", (0.4, 0.2, 0.6), "old"),
    "era_lay_or_free": ("event_soc_001", (0.1, 0.24, 0.62), "old"),
    "era_meat_pact": ("event_geo_003", (0.28, 0.0, 0.72), "old"),
    "era_new_trains": ("event_hist_campo_002", (0.0, 0.0, 0.5), "old", with_train((120, 44, 36), (214, 176, 96)), with_sprite("cr_crowd_party", -30, 284, 92)),
    "era_oil_rush": ("event_hist_cepo_002", (0.0, 0.1, 0.64), "old"),
    "era_price_pact": ("scenario_hyperinflation", (0.44, 0.06, 0.56), "old"),
    "era_rigged_ballot": ("event_hist_hiper_003", (0.1, 0.3, 0.6), "old"),
    "era_unemployed_camp": ("scenario_crisis_campo_2008", (0.0, 0.36, 0.6), "old"),
    "event_hist_duhalde_001": ("event_hist_corral_001", (0.0, 0.16, 0.62), "old"),
    "event_hist_duhalde_002": ("event_cri_debt_011", (0.0, 0.46, 0.54), "old"),
    "event_hist_duhalde_003": ("event_cri_impeach_001", (0.16, 0.0, 0.68), "dusk"),
    "event_hist_salida_001": ("event_hist_lla_003", (0.26, 0.06, 0.66), "dawn"),
    "event_hist_salida_002": ("scenario_austerity", (0.08, 0.12, 0.78), "dusk"),
    "event_hist_salida_003": ("event_hist_cepo_004", (0.1, 0.0, 0.8), "cold"),
    "scenario_cambiemos_2015": ("event_life_stab_001", (0.12, 0.0, 0.76), "day", balloons),
    "scenario_duhalde_2002": ("soc_strike", (0.0, 0.2, 0.72), "old"),
    "scenario_frondizi_1958": ("event_hist_cepo_002", (0.0, 0.0, 1.0), "old"),
    "scenario_peron_1946": ("scenario_primavera_1983", (0.18, 0.06, 0.78), "old"),
    "scenario_peron_1973": ("pol_protest", (0.06, 0.06, 0.84), "old"),
    "scenario_yrigoyen_1930": ("event_pol_007", (0.0, 0.0, 0.84), "old"),
    # How today begins
    "start_brink": ("int_war", (0.0, 0.0, 1.0), "alarm"),
    "start_cartel": ("eco_dollar_blue", (0.1, 0.0, 0.86), "dusk"),
    "start_default": ("event_cri_debt_010", (0.1, 0.0, 0.8), "alarm"),
    "start_epidemic": ("soc_health", (0.0, 0.0, 0.8), "sick"),
    "start_malvinas": ("event_hist_mal_001", (0.2, 0.1, 0.8), "cold"),
    "start_split": ("event_arg_004", (0.1, 0.16, 0.8), "dusk"),
    "start_tailwind": ("scenario_commodity_boom", (0.2, 0.1, 0.8), "dawn"),
    "start_trade_war": ("event_int_006", (0.0, 0.06, 0.8), "alarm"),
}

PICTURES = {
    **{name: partial(crop_card, *recipe) for name, recipe in CROPS.items()},
    "mundo_rural_school": partial(classroom, "char_docente_normal"),
    "mundo_school_drill": partial(classroom, "char_docente_panic", "alarm", False),
}
