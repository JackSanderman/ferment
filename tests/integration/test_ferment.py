from gltest import get_contract_factory
from gltest.assertions import tx_execution_succeeded


def test_pitch_and_tend():
    factory = get_contract_factory("Ferment")
    contract = factory.deploy(args=[])

    # Pitch a sourdough starter.
    pitch = contract.pitch_culture(
        args=["SOURDOUGH", "Rye and spring water, warm shelf by the oven"]
    ).transact()
    assert tx_execution_succeeded(pitch)

    cultures = contract.get_cultures(args=[0]).call()
    assert len(cultures) >= 1
    first = cultures[0]
    cid = first["id"]
    assert first["kind"] == "SOURDOUGH"
    assert first["status"] == "ALIVE"
    assert first["stage"] == "PITCHED"
    start_reading = int(first["reading"])
    assert isinstance(start_reading, int)

    # Tend it with a sensible action that should advance the ferment.
    tend = contract.tend(
        args=[cid, "Fed it equal parts rye and water, kept it at a steady 26C overnight"]
    ).transact()
    assert tx_execution_succeeded(tend)

    after = contract.get_culture(args=[cid]).call()
    new_reading = int(after["reading"])
    # A real chemical reading, clamped into the sane sourdough range.
    assert 15 <= new_reading <= 75
    # The reading must have a unit and a stage that is one of the kind's stages.
    assert after["unit"] == "pH x10"
    assert after["stage"] in ["PITCHED", "RISING", "ACTIVE", "PEAKED", "RIPE"]
    assert len(after["history"]) >= 2
    assert after["status"] in ["ALIVE", "MATURE", "SPOILED"]

    stats = contract.get_stats().call()
    assert int(stats["cultures"]) >= 1
    assert int(stats["matured"]) >= 0

    kinds = contract.get_kinds().call()
    assert "SOURDOUGH" in kinds
    assert kinds["SOURDOUGH"][0] == "PITCHED"
