"""Research Gym: a zero-dependency autonomous research engine."""

__version__ = "0.1.0"

from .engine import DemoSimulator, GymEngine
from .models import HashChainedLedger

__all__ = ["DemoSimulator", "GymEngine", "HashChainedLedger", "__version__"]
